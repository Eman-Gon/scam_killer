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
        const response = await fetch("http://127.0.0.1:5000/generate_email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email_purpose: emailPurpose })
        });

        const data = await response.json();
        setHtmlContent(data.html_email || "Failed to generate email.");
        setIsLoading(false);
    };

    // Send email
    const sendEmail = async () => {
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
    };

    return (
        <div className="container">
            <h1>Email Generator & Sender</h1>

            <label>Email Purpose:</label>
            <input type="text" value={emailPurpose} onChange={(e) => setEmailPurpose(e.target.value)} />

            <button onClick={generateEmail} disabled={isLoading}>
                {isLoading ? "Generating..." : "Generate Email"}
            </button>

            {htmlContent && (
                <div>
                    <h2>Generated Email</h2>
                    <textarea
                        value={htmlContent}
                        onChange={(e) => setHtmlContent(e.target.value)}
                        rows="10"
                        style={{ width: "100%" }}
                    />

                    <h3>Recipient Details</h3>
                    <input type="text" placeholder="Recipient Name" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} />
                    <input type="email" placeholder="Recipient Email" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} />

                    <button onClick={sendEmail}>Send Email</button>
                </div>
            )}
        </div>
    );
}
