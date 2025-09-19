// Auto-clear verification result when input changes
const hashInput = document.getElementById("hash-input");
const hashOutput = document.getElementById("hash-output");
const hashLength = document.getElementById("hash-length");
const verifyResult = document.getElementById("verify-inline-result");
let autoHash = true;
let hashTimeout = null;
let encryptedDataLocal = "";
const contactForm = document.getElementById("contact-form");
const contactStatus = document.getElementById("contact-status");

contactForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  contactStatus.textContent = "Sending...";
  contactStatus.className = "mt-2 small text-primary";

  const formData = new FormData(contactForm);

  try {
    const response = await fetch(contactForm.action, {
      method: contactForm.method,
      body: formData,
      headers: { Accept: "application/json" },
    });

    if (response.ok) {
      contactStatus.textContent = "✅ Message sent successfully!";
      contactStatus.className = "mt-2 small text-success";
      contactForm.reset();
    } else {
      const data = await response.json();
      contactStatus.textContent = data?.errors
        ? data.errors.map((err) => err.message).join(", ")
        : "Failed to send message.";
      contactStatus.className = "mt-2 small text-danger";
    }
  } catch (error) {
    console.error(error);
    contactStatus.textContent = "Error sending message. Try again later.";
    contactStatus.className = "mt-2 small text-danger";
  }
});

// Toggle auto-hash
function toggleAutoHash() {
  autoHash = !autoHash;
  document.getElementById("auto-hash-toggle").textContent = `Auto Hash: ${
    autoHash ? "On" : "Off"
  }`;
  if (autoHash) generateHash();
}

// SHA-3 Hash Generator
function generateHash() {
  const input = hashInput.value.trim();
  const hashType = document.getElementById("hash-type").value;

  if (!input) {
    hashOutput.textContent = "Please enter some text to hash.";
    hashLength.textContent = "0";
    return;
  }

  if (!CryptoJS?.SHA3) {
    hashOutput.textContent = "CryptoJS or SHA3 support is not available.";
    hashLength.textContent = "0";
    return;
  }

  const bitsMap = {
    "SHA3-224": 224,
    "SHA3-256": 256,
    "SHA3-384": 384,
    "SHA3-512": 512,
  };
  try {
    const hash = CryptoJS.SHA3(input, {
      outputLength: bitsMap[hashType],
    }).toString();
    hashOutput.textContent = hash;
    hashLength.textContent = hash.length;
  } catch (e) {
    console.error(e);
    hashOutput.textContent = "Error generating hash.";
    hashLength.textContent = "0";
  }
}

// Verify inline
function verifyHashInline() {
  const candidate =
    document.getElementById("verify-candidate-input").value.trim() ||
    hashInput.value.trim();
  const providedHash = document
    .getElementById("verify-hash-input")
    .value.trim();
  const hashType = document.getElementById("hash-type").value;

  if (!candidate || !providedHash) {
    verifyResult.textContent = "Enter candidate text and the hash to verify.";
    verifyResult.className = "mt-2 small text-muted";
    return;
  }

  const bitsMap = {
    "SHA3-224": 224,
    "SHA3-256": 256,
    "SHA3-384": 384,
    "SHA3-512": 512,
  };
  const candidateHash = CryptoJS.SHA3(candidate, {
    outputLength: bitsMap[hashType],
  }).toString();

  verifyResult.textContent =
    candidateHash === providedHash
      ? "✅ Match — candidate produces the same hash"
      : "❌ No match";
  verifyResult.className = `mt-2 small ${
    candidateHash === providedHash ? "text-success" : "text-danger"
  }`;
  verifyResult.scrollIntoView({ behavior: "smooth", block: "center" });
}

// AES Encryption/Decryption
function encryptMessage() {
  const message = document.getElementById("encrypt-input").value.trim();
  const password = document.getElementById("encrypt-password").value.trim();
  const outputEl = document.getElementById("encrypt-output");
  const statusEl = document.getElementById("encrypt-status");

  if (!message || !password) {
    outputEl.textContent = "Please enter both a message and password.";
    statusEl.textContent = "Missing required fields";
    statusEl.className = "mt-2 small text-danger";
    return;
  }

  try {
    encryptedDataLocal = CryptoJS.AES.encrypt(message, password).toString();
    outputEl.textContent = encryptedDataLocal;
    statusEl.textContent = "Message encrypted successfully";
    statusEl.className = "mt-2 small text-success";
  } catch (e) {
    console.error(e);
    outputEl.textContent = "Encryption failed.";
    statusEl.textContent = "Encryption error";
    statusEl.className = "mt-2 small text-danger";
  }
}

function decryptMessage() {
  const password = document.getElementById("encrypt-password").value.trim();
  const outputEl = document.getElementById("encrypt-output");
  const statusEl = document.getElementById("encrypt-status");

  if (!encryptedDataLocal || !password) {
    outputEl.textContent =
      "Please encrypt a message first and enter the password.";
    statusEl.textContent = "No encrypted data or missing password";
    statusEl.className = "mt-2 small text-danger";
    return;
  }

  try {
    const decrypted = CryptoJS.AES.decrypt(
      encryptedDataLocal,
      password
    ).toString(CryptoJS.enc.Utf8);
    if (decrypted) {
      outputEl.textContent = decrypted;
      statusEl.textContent = "Message decrypted successfully";
      statusEl.className = "mt-2 small text-success";
    } else {
      outputEl.textContent = "Decryption failed. Wrong password?";
      statusEl.textContent = "Decryption failed - check password";
      statusEl.className = "mt-2 small text-danger";
    }
  } catch (e) {
    console.error(e);
    outputEl.textContent = "Decryption failed. Wrong password?";
    statusEl.textContent = "Decryption error";
    statusEl.className = "mt-2 small text-danger";
  }
}

// Copy functions
function copyHashOutput() {
  const text = hashOutput.textContent;
  if (!text) return;
  navigator.clipboard
    .writeText(text)
    .then(() => alert("SHA-3 hash copied to clipboard"));
}

function copyEncrypted() {
  const text = document.getElementById("encrypt-output").textContent;
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    const st = document.getElementById("encrypt-status");
    st.textContent = "Copied to clipboard";
    st.className = "mt-2 small text-success";
  });
}

// Auto-generate hash on input change with debounce
if (hashInput) {
  hashInput.addEventListener("input", function () {
    verifyResult.textContent = "";
    clearTimeout(hashTimeout);
    if (!autoHash) return;
    hashTimeout = setTimeout(() => generateHash(), 250);
  });
}

// Initial hash on page load
document.addEventListener("DOMContentLoaded", () => {
  if (hashInput) {
    hashInput.value = "Hello, SHA-3!";
    generateHash();
  }
});
