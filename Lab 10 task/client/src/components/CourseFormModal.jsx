import { useEffect, useRef, useState } from "react";

const EMPTY = {
  title: "",
  description: "",
  instructor: "",
  category: "",
  price: "",
  enrolledStudents: "0"
};

const SUGGESTED_CATEGORIES = [
  "Web Development",
  "Data Science",
  "Mobile Development",
  "UI/UX Design",
  "Cloud & DevOps",
  "Business"
];

function validate(values) {
  const errors = {};

  if (!values.title.trim()) errors.title = "Title is required.";
  if (!values.description.trim()) errors.description = "Description is required.";
  if (!values.instructor.trim()) errors.instructor = "Instructor is required.";
  if (!values.category.trim()) errors.category = "Category is required.";

  if (values.price === "" || Number.isNaN(Number(values.price))) {
    errors.price = "Enter a valid price.";
  } else if (Number(values.price) < 0) {
    errors.price = "Price cannot be negative.";
  }

  if (
    values.enrolledStudents !== "" &&
    (Number.isNaN(Number(values.enrolledStudents)) || Number(values.enrolledStudents) < 0)
  ) {
    errors.enrolledStudents = "Must be 0 or more.";
  }

  return errors;
}

export default function CourseFormModal({ mode, initialCourse, categories, onClose, onSave }) {
  const [values, setValues] = useState(() =>
    initialCourse
      ? {
          title: initialCourse.title ?? "",
          description: initialCourse.description ?? "",
          instructor: initialCourse.instructor ?? "",
          category: initialCourse.category ?? "",
          price: String(initialCourse.price ?? ""),
          enrolledStudents: String(initialCourse.enrolledStudents ?? 0)
        }
      : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);
  const firstFieldRef = useRef(null);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape" && !saving) onClose();
    }

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    firstFieldRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose, saving]);

  function update(field) {
    return (event) => {
      const { value } = event.target;
      setValues((prev) => ({ ...prev, [field]: value }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    setSubmitError("");

    try {
      await onSave(
        {
          title: values.title.trim(),
          description: values.description.trim(),
          instructor: values.instructor.trim(),
          category: values.category.trim(),
          price: Number(values.price),
          enrolledStudents: values.enrolledStudents === "" ? 0 : Number(values.enrolledStudents)
        },
        initialCourse?._id
      );
    } catch (error) {
      setSubmitError(error.message || "Could not save the course.");
      setSaving(false);
    }
  }

  const isEdit = mode === "edit";
  const categoryOptions = [...new Set([...categories, ...SUGGESTED_CATEGORIES])];

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="course-form-title">
        <div className="modal__head">
          <div>
            <p className="eyebrow">{isEdit ? "Update course" : "New course"}</p>
            <h2 id="course-form-title">{isEdit ? "Edit course" : "Add a new course"}</h2>
          </div>
          <button
            type="button"
            className="iconBtn"
            onClick={onClose}
            disabled={saving}
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>

        <form className="form" onSubmit={handleSubmit} noValidate>
          {submitError && (
            <div className="form__alert" role="alert">
              {submitError}
            </div>
          )}

          <div className="form__grid">
            <label className={`field field--full ${errors.title ? "field--invalid" : ""}`}>
              <span className="field__label">Title</span>
              <input
                ref={firstFieldRef}
                type="text"
                value={values.title}
                onChange={update("title")}
                maxLength={140}
                placeholder="e.g. The Complete Web Development Bootcamp"
                autoComplete="off"
              />
              {errors.title && <span className="field__error">{errors.title}</span>}
            </label>

            <label className={`field field--full ${errors.description ? "field--invalid" : ""}`}>
              <span className="field__label">Description</span>
              <textarea
                rows={3}
                value={values.description}
                onChange={update("description")}
                maxLength={600}
                placeholder="What will students learn in this course?"
              />
              {errors.description && <span className="field__error">{errors.description}</span>}
            </label>

            <label className={`field ${errors.instructor ? "field--invalid" : ""}`}>
              <span className="field__label">Instructor</span>
              <input
                type="text"
                value={values.instructor}
                onChange={update("instructor")}
                maxLength={100}
                placeholder="e.g. Angela Yu"
                autoComplete="off"
              />
              {errors.instructor && <span className="field__error">{errors.instructor}</span>}
            </label>

            <label className={`field ${errors.category ? "field--invalid" : ""}`}>
              <span className="field__label">Category</span>
              <input
                type="text"
                list="category-suggestions"
                value={values.category}
                onChange={update("category")}
                maxLength={80}
                placeholder="e.g. Web Development"
                autoComplete="off"
              />
              <datalist id="category-suggestions">
                {categoryOptions.map((option) => (
                  <option key={option} value={option} />
                ))}
              </datalist>
              {errors.category && <span className="field__error">{errors.category}</span>}
            </label>

            <label className={`field ${errors.price ? "field--invalid" : ""}`}>
              <span className="field__label">Price (USD)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={values.price}
                onChange={update("price")}
                placeholder="19.99"
              />
              {errors.price && <span className="field__error">{errors.price}</span>}
            </label>

            <label className={`field ${errors.enrolledStudents ? "field--invalid" : ""}`}>
              <span className="field__label">Enrolled students</span>
              <input
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={values.enrolledStudents}
                onChange={update("enrolledStudents")}
                placeholder="0"
              />
              {errors.enrolledStudents && (
                <span className="field__error">{errors.enrolledStudents}</span>
              )}
            </label>
          </div>

          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? "Saving…" : isEdit ? "Save changes" : "Create course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
