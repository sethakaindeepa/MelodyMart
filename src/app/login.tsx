
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  StatusBar,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { loginUser } from "../services/authService";
import { registerForPushNotifications } from "../services/notificationService";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  
const handleLogin = async () => {
  if (!email.trim() || !password) {
    Alert.alert(
      "Missing Information",
      "Please enter your email and password."
    );
    return;
  }

  try {
    setLoading(true);

    const user = await loginUser(email.trim(), password);

   
    if (user.role === "CUSTOMER") {
      try {
        await registerForPushNotifications();
      } catch (notificationError) {
        console.log(
          "Notification registration failed:",
          notificationError
        );
      }
    }

    if (user.role === "ADMIN") {
      router.replace("/admin");
    } else if (user.role === "CUSTOMER") {
      router.replace("/homepage");
    } else {
      Alert.alert(
        "Login Failed",
        "Your account has an invalid role."
      );
    }
  } catch (error: any) {
    let message = "Unable to log in. Please try again.";

    if (
      error.code === "auth/invalid-credential" ||
      error.code === "auth/user-not-found" ||
      error.code === "auth/wrong-password"
    ) {
      message = "Incorrect email or password.";
    } else if (error.code === "auth/invalid-email") {
      message = "Please enter a valid email address.";
    } else if (error.code === "auth/network-request-failed") {
      message = "Please check your internet connection.";
    } else if (error.message) {
      message = error.message;
    }

    Alert.alert("Login Failed", message);
  } finally {
    setLoading(false);
  }
};

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="dark-content" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.header}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoIcon}>♫</Text>
          </View>

          <Text style={styles.brandName}>MelodyMart</Text>

          <Text style={styles.tagline}>
            Your world of musical instruments
          </Text>
        </View>

        
        <View style={styles.card}>
          <Text style={styles.title}>Welcome Back!</Text>

          <Text style={styles.subtitle}>
            Sign in to continue your musical journey.
          </Text>

          
          <Text style={styles.label}>Email Address</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your email address"
            placeholderTextColor="#94A3B8"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
          />

          
          <Text style={styles.label}>Password</Text>

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter your password"
              placeholderTextColor="#94A3B8"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              editable={!loading}
            />

            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              disabled={loading}
            >
              <Text style={styles.showText}>
                {showPassword ? "Hide" : "Show"}
              </Text>
            </TouchableOpacity>
          </View>

          
          <TouchableOpacity
            style={[
              styles.loginButton,
              loading && styles.disabledButton,
            ]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.loginButtonText}>Sign In</Text>
            )}
          </TouchableOpacity>

          
          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>
              Don't have an account?{" "}
            </Text>

            <Link href="/register" asChild>
              <TouchableOpacity disabled={loading}>
                <Text style={styles.registerLink}>Create Account</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>

        
        <Text style={styles.footerText}>
          Discover your sound. Find your instrument.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EAF5FF",
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 35,
  },

  header: {
    alignItems: "center",
    marginBottom: 28,
  },

  logoCircle: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: "#2376C9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    elevation: 5,
  },

  logoIcon: {
    fontSize: 36,
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  brandName: {
    fontSize: 29,
    fontWeight: "800",
    color: "#164A7B",
    letterSpacing: 0.5,
  },

  tagline: {
    fontSize: 13,
    color: "#66839D",
    marginTop: 5,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    elevation: 5,
    shadowColor: "#164A7B",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.09,
    shadowRadius: 12,
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#173B5E",
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 13,
    color: "#8295A8",
    lineHeight: 20,
    marginBottom: 25,
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#294C6B",
    marginBottom: 8,
    marginTop: 15,
  },

  input: {
    height: 52,
    borderWidth: 1,
    borderColor: "#D8E8F5",
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 14,
    color: "#183B5B",
    backgroundColor: "#F8FBFF",
  },

  passwordContainer: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D8E8F5",
    borderRadius: 12,
    paddingHorizontal: 15,
    backgroundColor: "#F8FBFF",
  },

  passwordInput: {
    flex: 1,
    height: "100%",
    fontSize: 14,
    color: "#183B5B",
  },

  showText: {
    color: "#2376C9",
    fontSize: 13,
    fontWeight: "700",
    paddingLeft: 10,
  },

  loginButton: {
    height: 54,
    backgroundColor: "#2376C9",
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 30,
    elevation: 3,
  },

  disabledButton: {
    opacity: 0.65,
  },

  loginButtonText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  registerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
    flexWrap: "wrap",
  },

  registerText: {
    fontSize: 13,
    color: "#71869A",
  },

  registerLink: {
    fontSize: 13,
    fontWeight: "800",
    color: "#2376C9",
  },

  footerText: {
    textAlign: "center",
    color: "#7894AB",
    fontSize: 12,
    marginTop: 25,
  },
});
