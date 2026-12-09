
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-firebase-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const FIREBASE_PROJECT_ID = "melodymart-4da3f";

const notificationMessages: Record<string, string> = {
  PENDING: "Your order has been received!",
  PROCESSING: "Your order is being prepared.",
  SHIPPED: "Your order has been shipped!",
  DELIVERED: "Your order has been delivered.",
  CANCELLED: "Your order has been cancelled.",
};

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}


async function getFirestoreDocument(
  path: string,
  idToken: string,
) {
  const url =
    `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/${path}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Unable to read Firestore document.");
  }

  return await response.json();
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    
    const idToken = req.headers.get("x-firebase-token");

    if (!idToken) {
      return jsonResponse(
        { error: "Firebase authentication token is required." },
        401,
      );
    }

   
    const firebaseApiKey = Deno.env.get("FIREBASE_WEB_API_KEY");

    if (!firebaseApiKey) {
      throw new Error("Firebase API key is not configured.");
    }

    const verificationResponse = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseApiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          idToken,
        }),
      },
    );

    if (!verificationResponse.ok) {
      return jsonResponse(
        { error: "Invalid or expired Firebase login." },
        401,
      );
    }

    const verificationData = await verificationResponse.json();
    const firebaseUser = verificationData.users?.[0];

    if (!firebaseUser?.localId) {
      return jsonResponse(
        { error: "Unable to verify Firebase user." },
        401,
      );
    }

    const adminUid = firebaseUser.localId;

   
    const adminDocument = await getFirestoreDocument(
      `users/${adminUid}`,
      idToken,
    );

    const adminRole =
      adminDocument?.fields?.role?.stringValue;

    if (adminRole !== "ADMIN") {
      return jsonResponse(
        { error: "Only administrators can send order notifications." },
        403,
      );
    }

    
    const { orderId, status } = await req.json();

    const allowedStatuses = [
      "PENDING",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ];

    if (
      typeof orderId !== "string" ||
      !orderId.trim() ||
      !allowedStatuses.includes(status)
    ) {
      return jsonResponse(
        { error: "Invalid order ID or order status." },
        400,
      );
    }

    
    const orderDocument = await getFirestoreDocument(
      `orders/${orderId}`,
      idToken,
    );

    if (!orderDocument) {
      return jsonResponse(
        { error: "Order not found." },
        404,
      );
    }

    const orderFields = orderDocument.fields;

    
    if (orderFields?.status?.stringValue !== status) {
      return jsonResponse(
        { error: "The order status does not match Firestore." },
        400,
      );
    }

    const customerId =
      orderFields?.customerId?.stringValue;

    if (!customerId) {
      return jsonResponse(
        { error: "Customer information not found." },
        404,
      );
    }

    
    const customerDocument = await getFirestoreDocument(
      `users/${customerId}`,
      idToken,
    );

    if (!customerDocument) {
      return jsonResponse(
        { error: "Customer account not found." },
        404,
      );
    }

    const tokenValues =
      customerDocument.fields?.expoPushTokens
        ?.arrayValue?.values ?? [];

    const pushTokens = tokenValues
      .map((item: { stringValue?: string }) => item.stringValue)
      .filter(
        (token: unknown): token is string =>
          typeof token === "string" &&
          token.startsWith("ExponentPushToken["),
      );

    if (pushTokens.length === 0) {
      return jsonResponse({
        success: true,
        notificationSent: false,
        message: "Customer has no registered Expo Push Tokens.",
      });
    }

    
    const title = "MelodyMart Order Update";

    const messages = pushTokens.map((token: string) => ({
      to: token,
      sound: "default",
      title,
      body: notificationMessages[status],
      data: {
        orderId,
        status,
      },
    }));

    
    const expoResponse = await fetch(
      "https://exp.host/--/api/v2/push/send",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Accept-Encoding": "gzip, deflate",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(messages),
      },
    );

    const expoResult = await expoResponse.json();

    if (!expoResponse.ok) {
      throw new Error("Expo Push API failed to send notifications.");
    }

    return jsonResponse({
      success: true,
      notificationSent: true,
      recipientCount: pushTokens.length,
      expoResponse: expoResult,
    });
  } catch (error) {
    console.error("Order notification error:", error);

    return jsonResponse(
      { error: "Unable to send order notification." },
      500,
    );
  }
});
