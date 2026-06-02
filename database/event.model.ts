import mongoose, { Document, Model, Schema } from "mongoose";

export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: "online" | "offline" | "hybrid";
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true, trim: true },
    // Unique slug derived from title — indexed for fast lookups
    slug: { type: String, unique: true, trim: true },
    description: { type: String, required: true, trim: true },
    overview: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    mode: {
      type: String,
      required: true,
      enum: ["online", "offline", "hybrid"],
    },
    audience: { type: String, required: true, trim: true },
    agenda: { type: [String], required: true },
    organizer: { type: String, required: true, trim: true },
    tags: { type: [String], required: true },
  },
  { timestamps: true }
);

EventSchema.pre("save", function (this: IEvent, next) {
  // Regenerate slug only when title is new or has changed
  if (this.isNew || this.isModified("title")) {
    this.slug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")   // strip non-word chars
      .replace(/[\s_]+/g, "-")    // spaces/underscores → hyphens
      .replace(/^-+|-+$/g, "");   // trim leading/trailing hyphens
  }

  // Normalize date to ISO date string (YYYY-MM-DD)
  if (this.isNew || this.isModified("date")) {
    const parsed = new Date(this.date);
    if (isNaN(parsed.getTime())) {
      return next(new Error(`Invalid date value: "${this.date}"`));
    }
    this.date = parsed.toISOString().split("T")[0];
  }

  // Normalize time to HH:MM (24-hour) — rejects anything unparseable
  if (this.isNew || this.isModified("time")) {
    const match = this.time.match(/^(\d{1,2}):(\d{2})(?::\d{2})?(?:\s*(am|pm))?$/i);
    if (!match) {
      return next(new Error(`Invalid time value: "${this.time}"`));
    }
    let hours = parseInt(match[1], 10);
    const minutes = match[2];
    const meridiem = match[3]?.toLowerCase();

    if (meridiem === "pm" && hours !== 12) hours += 12;
    if (meridiem === "am" && hours === 12) hours = 0;

    this.time = `${String(hours).padStart(2, "0")}:${minutes}`;
  }

  // Guard against empty required arrays
  if (this.agenda.length === 0) {
    return next(new Error("agenda must contain at least one item"));
  }
  if (this.tags.length === 0) {
    return next(new Error("tags must contain at least one item"));
  }

  next();
});

const Event: Model<IEvent> =
  mongoose.models.Event ?? mongoose.model<IEvent>("Event", EventSchema);

export default Event;
