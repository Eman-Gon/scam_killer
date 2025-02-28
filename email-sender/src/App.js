import React, { useState } from "react";

export default function App() {
    const [emailPurpose, setEmailPurpose] = useState("");
    const [htmlContent, setHtmlContent] = useState("");
    const [recipientEmail, setRecipientEmail] = useState("");
    const [recipientName, setRecipientName] = useState("");
    const [subject, setSubject] = useState("Important Update");
    const [isLoading, setIsLoading] = useState(false);

    // Fetch HTML content from backend
    const generateEmail = async () => {
        setIsLoading(true);
        try {
            const response = await fetch("http://127.0.0.1:5000/generate_email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email_purpose: emailPurpose })
            });

            const data = await response.json();
            setHtmlContent(data.html_email || "Failed to generate email.");
        } catch (error) {
            console.error("Error generating email:", error);
            setHtmlContent("Error generating email.");
        }
        setIsLoading(false);
    };

    // Send email
    const sendEmail = async () => {
        try {
            const response = await fetch("http://127.0.0.1:5000/send_email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    recipient_email: recipientEmail,
                    recipient_name: recipientName,
                    subject: subject,
                    html_content: htmlContent
                })
            });

            const data = await response.json();
            alert(data.status || data.error);
        } catch (error) {
            console.error("Error sending email:", error);
            alert("Failed to send email.");
        }
    };

    return (
        <div style={{ maxWidth: "600px", margin: "auto", padding: "20px", fontFamily: "Arial, sans-serif" }}>
            <h1 style={{ textAlign: "center", color: "#007BFF" }}>Email Generator & Sender</h1>

            <label style={{ fontWeight: "bold" }}>Email Purpose:</label>
            <input
                type="text"
                value={emailPurpose}
                onChange={(e) => setEmailPurpose(e.target.value)}
                style={{ width: "100%", padding: "8px", marginBottom: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
            />

            <button
                onClick={generateEmail}
                disabled={isLoading}
                style={{
                    width: "100%",
                    padding: "10px",
                    background: "#007BFF",
                    color: "white",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer"
                }}
            >
                {isLoading ? "Generating..." : "Generate Email"}
            </button>

            {htmlContent && (
                <div style={{ marginTop: "20px", padding: "10px", border: "1px solid #ccc", background: "#fff" }}>
                    <h2>Email Preview</h2>
                    <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
                </div>
            )}

            <h3>Recipient Details</h3>
            <input
                type="text"
                placeholder="Recipient Name"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                style={{ width: "100%", padding: "8px", marginBottom: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
            />
            <input
                type="email"
                placeholder="Recipient Email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                style={{ width: "100%", padding: "8px", marginBottom: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
            />

            <button
                onClick={sendEmail}
                style={{
                    width: "100%",
                    padding: "10px",
                    background: "#28a745",
                    color: "white",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer",
                    marginTop: "10px"
                }}
            >
                Send Email
            </button>
        </div>
    );
}
