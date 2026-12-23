
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Bike,
  CarFront,
  ShieldCheck,
  Smartphone,
  Mail,
  LockKeyhole,
  ArrowRight,
  Eye,
  EyeOff,
  MapPin,
  Users,
} from "lucide-react";

import styles from "./login.module.css";

type LoginMethod = "mobile" | "email";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type ApiResponse = {
  detail?: string;
  message?: string;
  access_token?: string;
  token_type?: string;
  expires_in?: number;
  user?: {
    id: string;
    full_name: string;
    phone: string | null;
    email: string | null;
    role: string;
  };
};

export default function LoginPage() {
  const router = useRouter();

  const [method, setMethod] = useState<LoginMethod>("mobile");

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [otpRequested, setOtpRequested] = useState(false);
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  // Request OTP from backend
  const requestOtp = async () => {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setMessage("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/v1/auth/otp/request`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ phone }),
        }
      );

      const data: ApiResponse = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.detail || "Unable to send OTP.");
      }

      setOtpRequested(true);
      setOtp("");
      setMessage(
        data.message || "OTP generated. Check backend terminal."
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleMobileLogin = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    await requestOtp();
  };

  // Verify OTP and login
  const handleVerifyOtp = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      setMessage("Please enter the valid 6-digit OTP.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/v1/auth/otp/verify`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phone,
            otp,
          }),
        }
      );

      const data: ApiResponse = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.detail || "OTP verification failed.");
      }

      if (!data.access_token || !data.user) {
        throw new Error("Invalid login response from server.");
      }

      // Temporary development session storage.
      // Do not share this token with anyone.
      sessionStorage.setItem(
        "smartride_access_token",
        data.access_token
      );

      sessionStorage.setItem(
        "smartride_user",
        JSON.stringify(data.user)
      );

      setMessage("Login successful! Opening dashboard...");

      const role = data.user.role?.toLowerCase();

      if (role === "admin") {
        router.replace("/admin");
      } else if (role === "rider") {
        router.replace("/rider");
      } else {
        router.replace("/passenger");
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Email login is not connected yet
  const handleEmailLogin = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!email || !email.includes("@")) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    setMessage("Email authentication is not connected yet.");
  };

  const handleGoogleLogin = () => {
    setMessage("Google authentication is not connected yet.");
  };

  return (
    <main className={styles.page}>
      <section className={styles.leftPanel}>
        <div className={styles.brand}>
          <div className={styles.logo}>
            <CarFront size={27} />
          </div>
          <span>SmartRide</span>
        </div>

        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>
            <span className={styles.liveDot} />
            YOUR JOURNEY STARTS HERE
          </span>

          <h1>
            Move smarter.
            <br />
            <span>Travel better.</span>
          </h1>

          <p className={styles.heroDescription}>
            Your city, your ride, your freedom. Book reliable rides
            and travel comfortably with SmartRide.
          </p>

          <div className={styles.vehicleIllustration}>
            <div className={`${styles.circle} ${styles.circleOne}`} />
            <div className={`${styles.circle} ${styles.circleTwo}`} />

            <div className={styles.vehicleCard}>
              <div className={styles.vehicleIcon}>
                <Bike size={46} />
              </div>

              <div className={styles.vehicleText}>
                <strong>Every ride. One app.</strong>
                <span>Bike · Auto · Car · SUV</span>
              </div>

              <ArrowRight size={22} />
            </div>

            <div className={styles.mapPin}>
              <MapPin size={22} />
            </div>
          </div>
        </div>

        <div className={styles.trustRow}>
          <div>
            <ShieldCheck size={19} />
            <span>Safe journeys</span>
          </div>

          <div>
            <Users size={19} />
            <span>Trusted community</span>
          </div>
        </div>
      </section>

      <section className={styles.rightPanel}>
        <div className={styles.loginCard}>
          <div className={styles.mobileBrand}>
            <div className={styles.logo}>
              <CarFront size={25} />
            </div>
            <span>SmartRide</span>
          </div>

          <div className={styles.welcome}>
            <span className={styles.welcomeTag}>WELCOME BACK</span>
            <h2>Sign in to SmartRide</h2>
            <p>Enter your details to continue your journey.</p>
          </div>

          <div className={styles.methodTabs}>
            <button
              type="button"
              className={method === "mobile" ? styles.activeTab : ""}
              onClick={() => {
                setMethod("mobile");
                setMessage("");
                setOtpRequested(false);
                setOtp("");
              }}
            >
              <Smartphone size={17} />
              Mobile OTP
            </button>

            <button
              type="button"
              className={method === "email" ? styles.activeTab : ""}
              onClick={() => {
                setMethod("email");
                setMessage("");
              }}
            >
              <Mail size={17} />
              Email
            </button>
          </div>

          {method === "mobile" && !otpRequested && (
            <form className={styles.form} onSubmit={handleMobileLogin}>
              <label htmlFor="phone">Mobile number</label>

              <div className={styles.inputWrapper}>
                <span className={styles.countryCode}>+91</span>

                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="Enter 10-digit mobile number"
                  value={phone}
                  maxLength={10}
                  onChange={(event) => {
                    setPhone(
                      event.target.value.replace(/\D/g, "")
                    );
                    setMessage("");
                  }}
                  required
                />
              </div>

              <button
                type="submit"
                className={styles.primaryButton}
                disabled={loading}
              >
                {loading ? "Sending OTP..." : "Continue with OTP"}
                <ArrowRight size={18} />
              </button>
            </form>
          )}

          {method === "mobile" && otpRequested && (
            <form className={styles.form} onSubmit={handleVerifyOtp}>
              <label htmlFor="otp">Enter 6-digit OTP</label>

              <div className={styles.inputWrapper}>
                <LockKeyhole
                  size={18}
                  className={styles.inputIcon}
                />

                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="Enter OTP"
                  value={otp}
                  maxLength={6}
                  onChange={(event) => {
                    setOtp(
                      event.target.value.replace(/\D/g, "")
                    );
                    setMessage("");
                  }}
                  required
                />
              </div>

              <button
                type="submit"
                className={styles.primaryButton}
                disabled={loading}
              >
                {loading ? "Verifying..." : "Verify OTP & Login"}
                <ArrowRight size={18} />
              </button>

              <button
                type="button"
                className={styles.forgotButton}
                disabled={loading}
                onClick={() => {
                  setOtpRequested(false);
                  setOtp("");
                  setMessage("");
                }}
              >
                Change mobile number
              </button>

              <button
                type="button"
                className={styles.forgotButton}
                disabled={loading}
                onClick={requestOtp}
              >
                Resend OTP
              </button>
            </form>
          )}

          {method === "email" && (
            <form className={styles.form} onSubmit={handleEmailLogin}>
              <label htmlFor="email">Email address</label>

              <div className={styles.inputWrapper}>
                <Mail size={18} className={styles.inputIcon} />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setMessage("");
                  }}
                  required
                />
              </div>

              <div className={styles.passwordHeading}>
                <label htmlFor="password">Password</label>

                <button
                  type="button"
                  className={styles.forgotButton}
                  onClick={() =>
                    setMessage("Password recovery is not connected yet.")
                  }
                >
                  Forgot password?
                </button>
              </div>

              <div className={styles.inputWrapper}>
                <LockKeyhole size={18} className={styles.inputIcon} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setMessage("");
                  }}
                  required
                />

                <button
                  type="button"
                  className={styles.eyeButton}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <button type="submit" className={styles.primaryButton}>
                Sign in
                <ArrowRight size={18} />
              </button>
            </form>
          )}

          {message && (
            <div className={styles.message} role="status" aria-live="polite">
              {message}
            </div>
          )}

          <div className={styles.separator}>
            <span />
            <p>OR CONTINUE WITH</p>
            <span />
          </div>

          <button
            type="button"
            className={styles.googleButton}
            onClick={handleGoogleLogin}
          >
            <span className={styles.googleG}>G</span>
            Continue with Google
          </button>

          <p className={styles.signupText}>
            New to SmartRide?{" "}
            <Link href="/signup">Create an account</Link>
          </p>

          <div className={styles.securityNote}>
            <ShieldCheck size={16} />
            <span>Your information is protected and secure.</span>
          </div>
        </div>

        <footer className={styles.footer}>
          © 2026 SmartRide. All rights reserved.
        </footer>
      </section>
    </main>
  );
}
