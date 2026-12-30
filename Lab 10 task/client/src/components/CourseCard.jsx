const TONES = ["indigo", "teal", "amber", "rose", "violet"];
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const count = new Intl.NumberFormat("en-US");

function toneFor(text = "") {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return TONES[hash % TONES.length];
}

function initialsOf(name = "") {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "?"
  );
}

export default function CourseCard({ course, onEdit, onDelete }) {
  const price = Number(course.price) || 0;

  return (
    <article className="card">
      <div className="card__top">
        <span className={`chip chip--${toneFor(course.category)}`}>{course.category}</span>
        <span className="card__price">{price === 0 ? "Free" : money.format(price)}</span>
      </div>

      <h3 className="card__title">{course.title}</h3>
      <p className="card__desc">{course.description}</p>

      <div className="card__meta">
        <span className="avatar" aria-hidden="true">
          {initialsOf(course.instructor)}
        </span>
        <div className="card__metaText">
          <p className="card__instructor">{course.instructor}</p>
          <p className="card__students">{count.format(Number(course.enrolledStudents) || 0)} students enrolled</p>
        </div>
      </div>

      <div className="card__actions">
        <button type="button" className="btn btn--ghost btn--sm" onClick={onEdit}>
          Edit
        </button>
        <button type="button" className="btn btn--dangerGhost btn--sm" onClick={onDelete}>
          Delete
        </button>
      </div>
    </article>
  );
}
