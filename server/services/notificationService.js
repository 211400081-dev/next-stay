import nodemailer from 'nodemailer';
import { formatToPKT } from '../utils/dateUtils.js';

// Send booking confirmation email
export const sendBookingConfirmationEmail = async (booking) => {
    try {
        // Create transporter inside function to ensure env variables are loaded
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });

        const { guestName, guestPhone, room, checkIn, checkOut, guests, totalPrice, paymentMethod, _id } = booking;

        const checkInDate = formatToPKT(checkIn);
        const checkOutDate = formatToPKT(checkOut);

        const emailHTML = `
<!DOCTYPE html>
<html>
<head>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
            color: white;
            padding: 30px;
            text-align: center;
            border-radius: 10px 10px 0 0;
        }
        .header h1 {
            margin: 0;
            font-size: 28px;
        }
        .content {
            background: #f8fafc;
            padding: 30px;
            border-radius: 0 0 10px 10px;
        }
        .booking-ref {
            background: white;
            padding: 15px;
            border-left: 4px solid #2563eb;
            margin: 20px 0;
            font-size: 18px;
            font-weight: bold;
            color: #2563eb;
        }
        .details-box {
            background: white;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .detail-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #e2e8f0;
        }
        .detail-row:last-child {
            border-bottom: none;
        }
        .detail-label {
            color: #64748b;
            font-weight: 500;
        }
        .detail-value {
            color: #0f172a;
            font-weight: 600;
        }
        .total-row {
            background: #f1f5f9;
            padding: 15px;
            border-radius: 8px;
            margin-top: 10px;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px solid #e2e8f0;
            color: #64748b;
        }
        .checkmark {
            width: 60px;
            height: 60px;
            background: #10b981;
            border-radius: 50%;
            display: inline-block;
            margin: 20px auto;
            position: relative;
        }
        .checkmark:after {
            content: '✓';
            color: white;
            font-size: 40px;
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="checkmark"></div>
        <h1>Booking Confirmed!</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px;">Thank you for choosing NextStay</p>
    </div>
    
    <div class="content">
        <p>Dear <strong>${guestName}</strong>,</p>
        <p>Your reservation has been successfully confirmed. We look forward to welcoming you!</p>
        
        <div class="booking-ref">
            Booking Reference: #${_id.toString().slice(-8).toUpperCase()}
        </div>
        
        <div class="details-box">
            <h3 style="margin-top: 0; color: #0f172a;">Booking Details</h3>
            
            <div class="detail-row">
                <span class="detail-label">Room</span>
                <span class="detail-value">${room.name}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">Check-in</span>
                <span class="detail-value">${checkInDate}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">Check-out</span>
                <span class="detail-value">${checkOutDate}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">Guests</span>
                <span class="detail-value">${guests} ${guests > 1 ? 'Guests' : 'Guest'}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">Contact</span>
                <span class="detail-value">${guestPhone}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">Payment Method</span>
                <span class="detail-value">${paymentMethod === 'hotel' ? 'Pay at Hotel' : 'Credit Card'}</span>
            </div>

            <div class="detail-row">
                <span class="detail-label">Arrival Time</span>
                <span class="detail-value">${booking.arrivalTime || 'Not specified'}</span>
            </div>

            ${booking.specialRequests ? `
            <div class="detail-row">
                <span class="detail-label">Special Requests</span>
                <span class="detail-value">${booking.specialRequests}</span>
            </div>
            ` : ''}
            
            <div class="total-row">
                <div class="detail-row" style="border: none;">
                    <span class="detail-label" style="font-size: 18px;">Total Amount</span>
                    <span class="detail-value" style="font-size: 20px; color: #2563eb;">$${totalPrice.toFixed(2)}</span>
                </div>
            </div>
        </div>
        
        <div style="background: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
            <strong style="color: #92400e;">Important Information:</strong>
            <ul style="margin: 10px 0; padding-left: 20px; color: #78350f;">
                <li>Check-in time: 2:00 PM</li>
                <li>Check-out time: 11:00 AM</li>
                <li>Please bring a valid ID for verification</li>
                ${paymentMethod === 'hotel' ? '<li>Payment will be collected at check-in</li>' : ''}
            </ul>
        </div>
        
        <p style="margin-top: 30px;">If you have any questions or need to modify your booking, please contact us at:</p>
        <p style="margin: 5px 0;">📧 Email: support@nextstay.com</p>
        <p style="margin: 5px 0;">📞 Phone: +1 (555) 123-4567</p>
    </div>
    
    <div class="footer">
        <p><strong>NextStay Hotel</strong></p>
        <p style="font-size: 14px;">123 Hotel Street, City, Country</p>
        <p style="font-size: 12px; margin-top: 20px;">This is an automated email. Please do not reply to this message.</p>
    </div>
</body>
</html>
        `;

        const mailOptions = {
            from: `"NextStay Hotel" <${process.env.EMAIL_USER}>`,
            to: booking.user.email,
            subject: `Booking Confirmation - NextStay Hotel #${_id.toString().slice(-8).toUpperCase()}`,
            html: emailHTML
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Confirmation email sent:', info.messageId);
        return { success: true, messageId: info.messageId };

    } catch (error) {
        console.error('❌ Error sending email:', error);
        return { success: false, error: error.message };
    }
};

// Send payment receipt email
export const sendPaymentReceiptEmail = async (booking, amountPaid) => {
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });

        const { guestName, room, _id, paidAmount } = booking;

        const emailHTML = `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #10b981; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e2e8f0; }
        .amount-box { text-align: center; margin: 20px 0; padding: 20px; background: white; border-radius: 8px; border: 2px dashed #10b981; }
        .amount { font-size: 32px; font-weight: bold; color: #059669; }
        .footer { text-align: center; margin-top: 30px; color: #64748b; font-size: 12px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Payment Receipt</h1>
    </div>
    <div class="content">
        <p>Dear <strong>${guestName}</strong>,</p>
        <p>This email is to confirm that we have received a payment for your reservation at NextStay Hotel.</p>
        
        <div class="amount-box">
            <p style="margin: 0; color: #64748b;">Amount Received</p>
            <div class="amount">PKR ${amountPaid.toFixed(2)}</div>
        </div>

        <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p style="margin: 5px 0;"><strong>Booking ID:</strong> #${_id.toString().slice(-8).toUpperCase()}</p>
            <p style="margin: 5px 0;"><strong>Room:</strong> ${room.name}</p>
            <p style="margin: 5px 0;"><strong>Total Paid So Far:</strong> PKR ${paidAmount.toFixed(2)}</p>
        </div>

        <p>Thank you for choosing NextStay Hotel. If you have any questions, please contact our reception.</p>
    </div>
    <div class="footer">
        <p>NextStay Hotel &copy; ${formatToPKT(new Date()).split(',')[1]?.trim() || new Date().getFullYear()}</p>
    </div>
</body>
</html>
        `;

        const mailOptions = {
            from: `"NextStay Hotel" <${process.env.EMAIL_USER}>`,
            to: booking.user.email,
            subject: `Payment Receipt - NextStay Hotel #${_id.toString().slice(-8).toUpperCase()}`,
            html: emailHTML
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Payment receipt email sent:', info.messageId);
        return { success: true, messageId: info.messageId };

    } catch (error) {
        console.error('❌ Error sending payment receipt email:', error);
        return { success: false, error: error.message };
    }
};

export default { sendBookingConfirmationEmail, sendPaymentReceiptEmail };
