import mongoose, { Document, Model, Schema, Types } from "mongoose";

export interface IBooking extends Document {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    // Indexed for efficient per-event booking queries
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email address"],
    },
  },
  { timestamps: true }
);

BookingSchema.pre("save", async function (this: IBooking, next) {
  // Prevent bookings that reference a non-existent event
  if (this.isNew || this.isModified("eventId")) {
    const exists = await mongoose.models.Event.exists({ _id: this.eventId });
    if (!exists) {
      return next(new Error(`Event not found: ${this.eventId.toString()}`));
    }
  }

  next();
});

const Booking: Model<IBooking> =
  mongoose.models.Booking ?? mongoose.model<IBooking>("Booking", BookingSchema);

export default Booking;
