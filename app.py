from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from dotenv import load_dotenv
import os
from openai import OpenAI
import smtplib
import ssl
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

# Set up OpenAI API key
client = OpenAI(
    api_key="",
)

# Flask app setup
app = Flask(__name__)
CORS(app)


# Hardcoded sender credentials
EMAIL_SENDER = "paperalertbot@gmail.com"
EMAIL_PASSWORD = "zuwv szlz jcuo nxnu"
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 465

# Directory to save generated emails
SAVE_DIRECTORY = "saved_emails"
os.makedirs(SAVE_DIRECTORY, exist_ok=True)

# Prompt template for generating phishing-style emails
GENERIC_PROMPT_TEMPLATE = """
You are tasked with creating an HTML email for a seemingly legitimate purpose. The purpose of this email is: {email_purpose}.
The email should look professional and mimic a legitimate business email, including elements such as a header, body, and footer.
The email must contain a clickable link, masked in HTML, that points to https://www.youtube.com/watch?v=E4WlUXrJgy4.
The entire response should solely and strictly be valid HTML without code fences or explanations.
"""

def generate_prompt(user_input):
    return GENERIC_PROMPT_TEMPLATE.format(email_purpose=user_input)

@app.route("/generate_email", methods=["POST"])
def generate_email():
    try:
        data = request.json
        email_purpose = data.get("email_purpose", "General business notification")

        # Generate the email content
        prompt = generate_prompt(email_purpose)
        # Call OpenAI API
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "user", "content": prompt}
            ],
            stream=True,
        )
        
        html_email = ""
        for chunk in response:
            html_email += chunk.choices[0].delta.content or ""


        # Save the email as an HTML file
        file_name = f"{SAVE_DIRECTORY}/{email_purpose.replace(' ', '_')}.html"
        with open(file_name, "w", encoding="utf-8") as file:
            file.write(html_email)

        return jsonify({"html_email": html_email, "file_path": file_name})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/send_email", methods=["POST"])
def send_email():
    try:
        data = request.json
        recipient_email = data["recipient_email"]
        recipient_name = data.get("recipient_name", "User")
        subject = data.get("subject", "Important Update")
        html_content = data["html_content"]

        # Configure email
        msg = MIMEMultipart()
        msg["From"] = f"Paper Alert <{EMAIL_SENDER}>"
        msg["To"] = recipient_email
        msg["Subject"] = subject
        msg.attach(MIMEText(html_content, "html"))

        # Send email
        context = ssl.create_default_context()
        with smtplib.SMTP_SSL(SMTP_SERVER, SMTP_PORT, context=context) as server:
            server.login(EMAIL_SENDER, EMAIL_PASSWORD)
            server.sendmail(EMAIL_SENDER, recipient_email, msg.as_string())

        return jsonify({"status": "Email sent successfully!"})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(port=5000, debug=True)
