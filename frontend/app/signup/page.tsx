
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  CarFront,
  Bike,
  UserRound,
  Users,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  BriefcaseBusiness,
} from "lucide-react";

import styles from "./signup.module.css";

type AccountType = "passenger" | "rider";

export default function SignupPage() {
  const [accountType, setAccountType] = useState<AccountType | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [message, setMessage] = useState("");

  const handleSignup = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!accountType) {
      setMessage("Please select your account type.");
      return;
    }

    if (fullName.trim().length < 3) {
      setMessage("Please enter your full name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Password and confirm password do not match.");
      return;
    }

    if (!acceptedTerms) {
      setMessage("Please accept the Terms and Conditions.");
      return;
    }

    setMessage(
      `Demo mode: ${accountType === "passenger" ? "Passenger" : "Rider"} registration form validated. Backend registration will be connected later.`
    );
  };

  const handleGoogleSignup = () => {
    if (!accountType) {
      setMessage("Please select Passenger or Rider first.");
      return;
    }

    setMessage("Demo mode: Google signup will be connected later.");
  };

  return (
    <main className={styles.page}>
      {/* LEFT BRANDING PANEL */}
      <section className={styles.leftPanel}>
        <Link href="/" className={styles.brand}>
          <div className={styles.logo}>
            <CarFront size={27} />
          </div>
          <span>SmartRide</span>
        </Link>

        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>
            <span className={styles.liveDot}></span>
            JOIN THE SMARTRIDE COMMUNITY
          </span>

          <h1>
            Your journey.
            <br />
            <span>Your choice.</span>
          </h1>

          <p className={styles.heroDescription}>
            Whether you want to travel or earn, SmartRide
            makes every journey smarter and easier.
          </p>

          <div className={styles.benefits}>
            <div>
              <div className={styles.benefitIcon}>
                <ShieldCheck size={21} />
              </div>
              <div>
                <strong>Safe and secure</strong>
                <span>Your account and journeys matter.</span>
              </div>
            </div>

            <div>
              <div className={styles.benefitIcon}>
                <Users size={21} />
              </div>
              <div>
                <strong>One trusted community</strong>
                <span>Connect with passengers and riders.</span>
              </div>
            </div>

            <div>
              <div className={styles.benefitIcon}>
                <BriefcaseBusiness size={21} />
              </div>
              <div>
                <strong>Travel or earn</strong>
                <span>Choose the account that suits you.</span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.leftFooter}>
          <ShieldCheck size={17} />
          <span>Building smarter journeys across India.</span>
        </div>
      </section>

      {/* RIGHT SIGNUP PANEL */}
      <section className={styles.rightPanel}>
        <div className={styles.signupCard}>
          <div className={styles.mobileBrand}>
            <div className={styles.logo}>
              <CarFront size={25} />
            </div>
            <span>SmartRide</span>
          </div>

          <div className={styles.heading}>
            <span className={styles.headingTag}>GET STARTED</span>
            <h2>Create your account</h2>
            <p>
              Join SmartRide and start your journey today.
            </p>
          </div>

          {/* ACCOUNT TYPE SELECTION */}
          <div className={styles.sectionLabel}>
            <span>Choose your account type</span>
            <span className={styles.required}>Required</span>
          </div>

          <div className={styles.accountTypes}>
            <button
              type="button"
              className={`${styles.accountOption} ${
                accountType === "passenger" ? styles.selected : ""
              }`}
              onClick={() => {
                setAccountType("passenger");
                setMessage("");
              }}
            >
              <div className={styles.optionIcon}>
                <UserRound size={25} />
              </div>

              <div className={styles.optionText}>
                <strong>Passenger</strong>
                <span>Book rides and travel</span>
              </div>

              {accountType === "passenger" && (
                <CheckCircle2
                  size={20}
                  className={styles.selectedIcon}
                />
              )}
            </button>

            <button
              type="button"
              className={`${styles.accountOption} ${
                accountType === "rider" ? styles.selected : ""
              }`}
              onClick={() => {
                setAccountType("rider");
                setMessage("");
              }}
            >
              <div className={styles.optionIcon}>
                <Bike size={25} />
              </div>

              <div className={styles.optionText}>
                <strong>Rider</strong>
                <span>Drive and earn money</span>
              </div>

              {accountType === "rider" && (
                <CheckCircle2
                  size={20}
                  className={styles.selectedIcon}
                />
              )}
            </button>
          </div>

          {accountType && (
            <div className={styles.selectedInfo}>
              <CheckCircle2 size={16} />
              <span>
                {accountType === "passenger"
                  ? "You are creating a Passenger account."
                  : "You are creating a Rider account. Vehicle documents can be submitted after registration."}
              </span>
            </div>
          )}

          {/* REGISTRATION FORM */}
          <form className={styles.form} onSubmit={handleSignup}>
            <div className={styles.field}>
              <label htmlFor="fullName">Full name</label>
              <div className={styles.inputWrapper}>
                <UserRound size={18} className={styles.inputIcon} />
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(event) => {
                    setFullName(event.target.value);
                    setMessage("");
                  }}
                  required
                />
              </div>
            </div>

            <div className={styles.field}>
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
                    setPhone(event.target.value.replace(/\D/g, ""));
                    setMessage("");
                  }}
                  required
                />
              </div>
            </div>

            <div className={styles.field}>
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
            </div>

            <div className={styles.field}>
              <label htmlFor="password">Create password</label>
              <div className={styles.inputWrapper}>
                <LockKeyhole size={18} className={styles.inputIcon} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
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
            </div>

            <div className={styles.field}>
              <label htmlFor="confirmPassword">Confirm password</label>
              <div className={styles.inputWrapper}>
                <LockKeyhole size={18} className={styles.inputIcon} />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    setMessage("");
                  }}
                  required
                />
                <button
                  type="button"
                  className={styles.eyeButton}
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* TERMS AND CONDITIONS */}
            <label className={styles.terms}>
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(event) => {
                  setAcceptedTerms(event.target.checked);
                  setMessage("");
                }}
              />
              <span>
                I agree to the <a href="#terms">Terms and Conditions</a>{" "}
                and <a href="#privacy">Privacy Policy</a>.
              </span>
            </label>

            {message && (
              <div className={styles.message} role="status" aria-live="polite">
                {message}
              </div>
            )}

            <button
              type="submit"
              className={styles.primaryButton}
              disabled={!accountType}
            >
              Create {accountType === "rider" ? "Rider" : "Passenger"} Account
              <ArrowRight size={18} />
            </button>
          </form>

          <div className={styles.separator}>
            <span></span>
            <p>OR SIGN UP WITH</p>
            <span></span>
          </div>

          <button
            type="button"
            className={styles.googleButton}
            onClick={handleGoogleSignup}
          >
            <span className={styles.googleG}>G</span>
            Continue with Google
          </button>

          <p className={styles.loginText}>
            Already have an account?{" "}
            <Link href="/login">Sign in</Link>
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
