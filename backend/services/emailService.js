
import nodemailer from "nodemailer";
console.log("SMTP CONFIG:", {
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_SECURE,
  user: process.env.EMAIL_USER
});

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: false,

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },

  requireTLS: true,
  connectionTimeout: 60000,
  greetingTimeout: 30000,
  socketTimeout: 60000,

  logger: true,
  debug: true,
});

const escapeHtml = (value = "") => {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
};

export const sendRentalConfirmationEmail = async (user, order) => {
  if (!user?.email) {
    throw new Error("User email address is missing.");
  }

  const itemsHtml = order.items
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.title)}</td>
          <td>${escapeHtml(item.format)}</td>
          <td>${item.quantity}</td>
          <td>Rs. ${Number(item.subtotal).toFixed(2)}</td>
        </tr>
      `
    )
    .join("");

  const rentalDate = new Date(order.rentalDate).toLocaleDateString();
  const dueDate = new Date(order.dueDate).toLocaleDateString();

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 650px; margin: auto;">
      <h2>Rental Confirmation</h2>

      <p>Dear ${escapeHtml(user.name || "Customer")},</p>

      <p>
        Your book rental has been successfully confirmed.
        Thank you for using our Library Book Rental System.
      </p>

      <h3>Order Details</h3>

      <p><strong>Order ID:</strong> ${escapeHtml(order._id)}</p>
      <p><strong>Rental Date:</strong> ${escapeHtml(rentalDate)}</p>
      <p><strong>Due Date:</strong> ${escapeHtml(dueDate)}</p>

      <h3>Rental Summary</h3>

      <table border="1" cellpadding="8" cellspacing="0"
        style="border-collapse: collapse; width: 100%;">
        <thead>
          <tr>
            <th>Book</th>
            <th>Format</th>
            <th>Quantity</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <h3>Total Rental Fee: Rs. ${Number(order.totalRentalFee).toFixed(2)}</h3>

      <p>Please return the books on or before the due date.</p>

      <p>Regards,<br/>Library Book Rental System</p>
    </div>
  `;

  const text = [
    "Rental Confirmation",
    `Order ID: ${order._id}`,
    `Rental Date: ${rentalDate}`,
    `Due Date: ${dueDate}`,
    "",
    ...order.items.map(
      (item) =>
        `${item.title} | ${item.format} | Quantity: ${item.quantity} | Subtotal: Rs. ${Number(item.subtotal).toFixed(2)}`
    ),
    "",
    `Total Rental Fee: Rs. ${Number(order.totalRentalFee).toFixed(2)}`,
  ].join("\n");

  return transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: user.email,
    subject: `Rental Confirmation - Order ${order._id}`,
    text,
    html,
  });
};
