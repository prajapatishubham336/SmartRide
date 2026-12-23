"use client";

import { useState } from "react";
import styles from "./page.module.css";

const documentTypes = [
  "Driving Licence",
  "Vehicle RC",
  "PUC Certificate",
  "Insurance",
];

export default function DocumentsPage() {
  const [selectedFiles, setSelectedFiles] = useState<
    Record<string, File | null>
  >({});
  const [message, setMessage] = useState("");

  function chooseFile(documentName: string, file: File | null) {
    setSelectedFiles((current) => ({
      ...current,
      [documentName]: file,
    }));
    setMessage(
      "File selected locally. It has not been uploaded to the server.",
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>My Documents</h1>
          <p className={styles.muted}>
            Keep your rider and vehicle documents ready for verification.
          </p>
        </div>
      </header>

      <div className={styles.notice}>
        Document selection is available. Server upload and admin verification
        require a connected backend document API.
      </div>

      <section className={styles.grid}>
        {documentTypes.map((documentName) => {
          const file = selectedFiles[documentName];

          return (
            <article
              className={`${styles.card} ${styles.documentCard}`}
              key={documentName}
            >
              <h2 className={styles.vehicleTitle}>{documentName}</h2>
              <p className={styles.muted}>
                {file ? file.name : "No file selected"}
              </p>
              <label
                className={`${styles.button} ${styles.buttonSecondary} ${styles.fileInputLabel}`}
              >
                Choose file
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  hidden
                  onChange={(event) =>
                    chooseFile(
                      documentName,
                      event.target.files?.[0] || null,
                    )
                  }
                />
              </label>
              <p>
                <span className={styles.badge}>
                  {file ? "Selected — not uploaded" : "Not uploaded"}
                </span>
              </p>
            </article>
          );
        })}
      </section>

      {message && <div className={styles.notice}>{message}</div>}
    </div>
  );
}
