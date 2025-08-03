import express from "express";
const router = express.Router();
export default router;

import twilio from "twilio";

const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_FROM,
        OWNER_PHONE_NUMBER, SEND_CONFIRMATION } = process.env;

const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

router.post("/", async (req, res, next) => {
  try {
    const { name, address, phone, preferredDropOff, notes } = req.body;
    if (!name || !address || !phone || !preferredDropOff) {
      return res.status(400).send("Missing required fields.");
    }
    // Format message for business owner
    const messageForOwner =
      `New blade sharpening request:\n` +
      `Name: ${name}\n` +
      `Address: ${address}\n` +
      `Phone: ${phone}\n` +
      `Preferred drop-off: ${preferredDropOff}\n` +
      `Notes: ${notes ?? ""}`;
    await client.messages.create({
      body: messageForOwner,
      from: TWILIO_PHONE_FROM,
      to: OWNER_PHONE_NUMBER,
    });
    // Optional confirmation to customer
    if (SEND_CONFIRMATION === "true") {
      await client.messages.create({
        body:
          `Thanks ${name}! We received your sharpening request. ` +
          `We’ll contact you shortly to confirm drop‑off details.`,
        from: TWILIO_PHONE_FROM,
        to: phone,
      });
    }
    res.status(201).send({ success: true });
  } catch (err) {
    next(err);
  }
});
