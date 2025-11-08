import smtplib
import ssl
from email.message import EmailMessage
from typing import Dict, Optional
import datetime

def bigFunction(RECIPIENT_NAME, RECEIVER_EMAIL, EMAIL_TOPICS) -> None:
    SENDER_EMAIL = "brieflynews.ai@gmail.com"
    SENDER_PASSWORD = "soqo oobx wmcy vwcy"
    SMTP_SERVER = "smtp.gmail.com"
    PORT = 587
    EMAIL_SUMMARY = """
Today's summary is a big win for Wolves in the league, beating Chelsea by 5 goals! 
The financial markets also saw a significant drop, with the S&P 500 down 7.5% as Jensen Huang made an unexpected announcement.
"""

    EMAIL_TOPICS_EDITED = dict()
    for topic in EMAIL_TOPICS:
        content = EMAIL_TOPICS[topic]
        res = ''
        topic1 = topic
        while topic1.find('_') != -1:
            res += topic1[:topic1.find('_')] + ' '
            topic1 = topic1[topic1.find('_')+1:]
        res += topic1
        res1 = ''
        for word in res.split(' '):
            res1 += word[0].upper() + word[1:] + ' '
        res1 = res1[:-1]
        EMAIL_TOPICS_EDITED[res1] = content
    
    if __name__ == "__main__":
        # Define content for email
        SENDER_ALIAS = "Briefly.ai"
        RECIPIENT_NAME = "Jonathan Chen" # Personalized greeting

        

        # 1. Generate Plain Text Body (Fallback)
        text_topics = ""
        for topic, content in EMAIL_TOPICS_EDITED.items():

            text_topics += (f"\n\n--- {topic.upper()} ---\n")
            text_topics += (content)

        email_text_body = f"""Good Morning {RECIPIENT_NAME},

    {EMAIL_SUMMARY}   
    
    {text_topics}

    ---
    This is a test email sent automatically from a Python Script.
    Regards,
    {SENDER_ALIAS}
    """
        
        # 2. Generate HTML Body (The visually appealing version)
        email_html_body = generate_html_body(
            recipient_name=RECIPIENT_NAME,
            summary=EMAIL_SUMMARY,
            topics=EMAIL_TOPICS_EDITED,
            sender_name=SENDER_ALIAS
        )

        temp = ''
        prev = ''
        for topic in EMAIL_TOPICS_EDITED:
            if prev != '':
                temp += (prev + ", ")
            prev = topic
        temp += "and " + prev
        email_subject = "Your Daily News by Briefly: " + temp
        
        # 3. Send the email (It now sends both text and HTML versions)
        send_email(
            subject=email_subject,
            text_body=email_text_body,
            html_body=email_html_body,
            receiver_email=RECEIVER_EMAIL,
            sender_email=SENDER_EMAIL,
            smtp_server=SMTP_SERVER,
            port=PORT,
            sender_password=SENDER_PASSWORD,
            sender_name=SENDER_ALIAS
        )    

# # --- Configuration ---
# # IMPORTANT: Use a generated 'App Password' from your email provider (e.g., Google)
# # Do NOT use your main account password.
# SENDER_EMAIL = "brieflynews.ai@gmail.com"
# SENDER_PASSWORD = "soqo oobx wmcy vwcy"
# RECEIVER_EMAIL = "jc8@andrew.cmu.edu" # Replace with your target recipient email
# SMTP_SERVER = "smtp.gmail.com"
# PORT = 587

# --- Email Content Data ---


# Dictionary of topics and their detailed content
EMAIL_TOPICS: Dict[str, str] = {
    "finance_update": "S&P 500 dropped 7.5% today, driven by unexpected inflation data and comments from tech leaders. Analysts suggest a quick recovery is unlikely.",
    "Premier League": "Wolves secured the league title in a stunning 5-0 victory over Chelsea. Manager Gary O'Neil praised the team's determination and tactical discipline throughout the season.",
    "Tech Trends": "New advancements in quantum computing were announced this week, promising faster processing speeds for secure data transfer in the near future."
}

#get time
def get_current_formatted_date() -> str:
    """
    Returns the current date formatted as 'Weekday, Month Day, Year' 
    e.g., 'Friday, November 8, 2025'.
    """
    # %A: Full weekday name | %B: Full month name | %d: Day of the month | %Y: Year
    return datetime.date.today().strftime("%A, %B %d, %Y")


# --- HTML Template Function ---
def generate_html_body(recipient_name: str, summary: str, topics: Dict[str, str], sender_name: str) -> str:
    """
    Generates a professionally styled HTML body for the newsletter.
    Uses simple table layouts and inline CSS for maximum email client compatibility.
    """
    current_date = get_current_formatted_date()

    topics_html = ""
    for title, content in topics.items():
        topics_html += f"""
        <tr>
            <td style="padding: 20px 30px 10px 30px;">
                <h2 style="font-family: Arial, sans-serif; font-size: 20px; color: #1a1a1a; margin: 0 0 5px 0;">{title}</h2>
                <p style="font-family: Arial, sans-serif; font-size: 16px; color: #444444; line-height: 150%; margin: 0;">{content}</p>
            </td>
        </tr>
        """

    html_content = f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Daily Newsletter</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f4f4f4;">

        <table border="0" cellpadding="0" cellspacing="0" width="100%">
            <tr>
                <td align="center" style="padding: 20px 0;">
                    <!-- Main Content Table (WIDER: 80% width with max-width for control) -->
                    <table border="0" cellpadding="0" cellspacing="0" width="80%" style="border-collapse: collapse; background-color: #ffffff; box-shadow: 0 4px 8px rgba(0,0,0,0.05); border-radius: 8px; overflow: hidden; max-width: 700px;">
                        
                        <!-- Header Section -->
                        <tr>
                            <td align="center" bgcolor="#4a69bd" style="padding: 30px 30px 10px 30px;">
                                <h1 style="font-family: Arial, sans-serif; font-size: 28px; color: #ffffff; margin: 0;">Briefly</h1>
                                <p style="font-family: Arial, sans-serif; font-size: 16px; color: #c0c0c0; margin: 10px 0 0 0;">{current_date}</p>
                            </td>
                        </tr>

                        <!-- Greeting and Summary -->
                        <tr>
                            <td style="padding: 25px 30px 15px 30px;">
                                <p style="font-family: Arial, sans-serif; font-size: 18px; color: #1a1a1a; margin: 0 0 15px 0;">
                                    **Good Morning, {recipient_name}!**
                                </p>
                                <p style="font-family: Arial, sans-serif; font-size: 16px; color: #333333; line-height: 160%; margin: 0; border-left: 4px solid #4a69bd; padding-left: 15px; background-color: #f8f8ff;">
                                    {summary}
                                </p>
                            </td>
                        </tr>

                        <!-- Separator -->
                        <tr>
                            <td style="padding: 0 30px;">
                                <hr style="border: 0; border-top: 1px solid #eeeeee;">
                            </td>
                        </tr>

                        <!-- Topics Section Title -->
                        <tr>
                            <td style="padding: 20px 30px 5px 30px;">
                                <h2 style="font-family: Arial, sans-serif; font-size: 22px; color: #4a69bd; margin: 0;">In Depth Today</h2>
                            </td>
                        </tr>

                        <!-- Topics Content -->
                        {topics_html}

                        <!-- Call to Action Button (Optional) -->
                        <tr>
                            <td align="center" style="padding: 20px 30px 30px 30px;">
                                <a href="https://example.com/full-story" target="_blank" style="display: inline-block; padding: 12px 25px; font-family: Arial, sans-serif; font-size: 16px; color: #ffffff; background-color: #e55039; border-radius: 5px; text-decoration: none; font-weight: bold;">
                                    Read Full Article Online
                                </a>
                            </td>
                        </tr>

                        <!-- Social Icons Row -->
                        <tr>
                            <td align="center" style="padding: 20px 30px 10px 30px;">
                                <!-- X Icon (using a bold 'X') -->
                                <a href="https://twitter.com/briefly_ai" target="_blank" style="text-decoration: none; color: #333333; font-size: 24px; font-weight: bold; padding: 0 10px;">X</a>
                                
                                <!-- Instagram Icon (using a generic square/circle unicode symbol, or just 'IG') -->
                                <a href="https://instagram.com/briefly_ai" target="_blank" style="text-decoration: none; color: #333333; font-size: 24px; padding: 0 10px; margin-left: 15px;">&#x1F4F7;</a>
                                
                                <!-- LinkedIn Icon (using a bold 'in') -->
                                <a href="https://linkedin.com/company/briefly_ai" target="_blank" style="text-decoration: none; color: #333333; font-size: 24px; font-weight: bold; padding: 0 10px; margin-left: 15px;">in</a>
                            </td>
                        </tr>

                        <!-- Preference Links Row -->
                        <tr>
                            <td align="center" style="font-family: Arial, sans-serif; font-size: 14px; color: #555555; padding: 10px 30px 5px 30px; line-height: 1.5;">
                                Update your email preferences or unsubscribe <a href="https://studio--studio-6188520353-fd2ce.us-central1.hosted.app/dashboard" target="_blank" style="color: #4a69bd; text-decoration: underline;">here</a>
                            </td>
                        </tr>

                        <!-- Copyright & Address Row -->
                        <tr>
                            <td align="center" style="font-family: Arial, sans-serif; font-size: 12px; color: #777777; padding: 5px 30px 20px 30px; line-height: 1.5;">
                                &copy; {datetime.date.today().year} Briefly.ai
                                <br>
                                <a href="https://maps.google.com/?q=5000+Forbes+Ave,+Pittsburgh,+PA,+15213" target="_blank" style="color: #4a69bd; text-decoration: underline;">5000 Forbes Ave, Pittsburgh, PA, 15213</a>
                            </td>
                        </tr>

                    </table>
                    <!-- End Main Content Table -->
                </td>
            </tr>
        </table>

    </body>
    </html>
    """
    return html_content

# --- Email Sending Function (Updated) ---

def send_email(subject: str, text_body: str, html_body: str, receiver_email: str, sender_email: str, smtp_server: str, port: int, sender_password: str, sender_name: str = "Daily Briefing") -> None:
    """
    Sends a multi-part email (text and HTML) using EmailMessage class.
    
    Args:
    subject (str): Subject line
    text_body (str): Plain text content (for clients that don't display HTML)
    html_body (str): HTML content for the newsletter
    receiver_email (str): email of recipient
    sender_name (str): Name to use for the 'from' header
    """

    try:
        context = ssl.create_default_context()

        # 1. Create email message object
        message = EmailMessage()
        message["Subject"] = subject
        message["From"] = f"{sender_name} <{sender_email}>"
        message["To"] = receiver_email

        # Set plain text content as a fallback
        message.set_content(text_body)

        # Add the HTML version. This creates a multi-part message.
        message.add_alternative(html_body, subtype='html')

        # 2. Connect to SMTP server to send email
        print(f"Attempting to connect to {smtp_server} on port {port}...")

        with smtplib.SMTP(smtp_server, port) as server:
            # Start TLS encryption
            server.starttls(context=context)
            # Login
            server.login(sender_email, sender_password)
            # Use send_message() for EmailMessage object
            server.send_message(message)

            print(f"Success! HTML Newsletter sent to {receiver_email} with subject: '{subject}'")

    except smtplib.SMTPAuthenticationError:
        print("\nERROR: Failed to log in to the SMTP server.")
        print("CRITICAL: Ensure SENDER_PASSWORD is an 'App Password' generated by your email provider.")
    except smtplib.SMTPException as e:
        print(f"\nERROR: An SMTP error occurred: {e}")
    except Exception as e:
        print(f"\nERROR: An unexpected error occurred: {e}")

# bigFunction("Jonathan Goat Chen", "jc8@andrew.cmu.edu", EMAIL_TOPICS)

class EmailHandler:
    def __init__(self, user_email, user_name):
        self.user_email = user_email
        self.user_name = user_name

    def send(self, content):
        bigFunction(self.user_name, self.user_email, content)