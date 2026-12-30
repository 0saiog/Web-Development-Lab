import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "./api";
import CourseCard from "./components/CourseCard";
import CourseFormModal from "./components/CourseFormModal";
import ConfirmDialog from "./components/ConfirmDialog";

const SORTERS = {
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  title: (a, b) => a.title.localeCompare(b.title),
  popular: (a, b) => (Number(b.enrolledStudents) || 0) - (Number(a.enrolledStudents) || 0),
  "price-asc": (a, b) => (Number(a.price) || 0) - (Number(b.price) || 0),
  "price-desc": (a, b) => (Number(b.price) || 0) - (Number(a.price) || 0)
};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});
const count = new Intl.NumberFormat("en-US");

export default function App() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [apiStatus, setApiStatus] = useState("checking");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");
  const [formState, setFormState] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, tone = "success") => {
    setToast({ message, tone, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const data = await api.listCourses();
      setCourses(Array.isArray(data) ? data : []);
      setLoadError("");
      setApiStatus("online");
    } catch (error) {
      setLoadError(error.message || "Could not reach the API.");
      setApiStatus("offline");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    api
      .health()
      .then(() => setApiStatus("online"))
      .catch(() => setApiStatus("offline"));
  }, [refresh]);

  const categories = useMemo(
    () =>
      [...new Set(courses.map((course) => course.category).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b)
      ),
    [courses]
  );

  const visibleCourses = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return courses
      .filter((course) => {
        if (category !== "all" && course.category !== category) return false;
        if (!needle) return true;
        return [course.title, course.description, course.instructor, course.category]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      })
      .sort(SORTERS[sort] || SORTERS.newest);
  }, [courses, query, category, sort]);

  const stats = useMemo(() => {
    const students = courses.reduce((sum, course) => sum + (Number(course.enrolledStudents) || 0), 0);
    const avgPrice = courses.length
      ? courses.reduce((sum, course) => sum + (Number(course.price) || 0), 0) / courses.length
      : 0;
    return { total: courses.length, students, avgPrice, categories: categories.length };
  }, [courses, categories]);

  async function handleSave(values, courseId) {
    if (courseId) {
      await api.updateCourse(courseId, values);
      showToast("Course updated successfully.");
    } else {
      await api.createCourse(values);
      showToast("Course created successfully.");
    }
    setFormState(null);
    await refresh({ silent: true });
  }

  async function handleDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await api.deleteCourse(deleteTarget._id);
      setDeleteTarget(null);
      showToast("Course deleted.");
      await refresh({ silent: true });
    } catch (error) {
      showToast(error.message || "Could not delete the course.", "error");
    } finally {
      setDeleting(false);
    }
  }

  const isFiltered = query.trim() !== "" || category !== "all";

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__inner">
          <div className="brand">
            <span className="brand__mark" aria-hidden="true">
              C
            </span>
            <div>
              <p className="brand__name">CourseHub</p>
              <p className="brand__sub">CSE343 · Lab 10 · Express API + MongoDB on Railway</p>
            </div>
          </div>

          <span className={`statusPill statusPill--${apiStatus}`}>
            <span className="statusPill__dot" aria-hidden="true" />
            {apiStatus === "online"
              ? "API online"
              : apiStatus === "offline"
                ? "API offline"
                : "Checking API…"}
          </span>
        </div>
      </header>

      <main className="page">
        <section className="hero">
          <div className="hero__copy">
            <p className="eyebrow eyebrow--light">Course management</p>
            <h1>
              Manage your courses, <span>beautifully.</span>
            </h1>
            <p className="hero__lead">
              Create, edit and track courses stored in MongoDB — served by the Lab 10 containerised
              API and deployed on Railway.
            </p>
          </div>
          <button
            type="button"
            className="btn btn--primary btn--lg"
            onClick={() => setFormState({ mode: "create" })}
          >
            <span aria-hidden="true">＋</span> Add course
          </button>
        </section>

        <section className="stats" aria-label="Course statistics">
          <div className="stat">
            <span className="stat__icon stat__icon--indigo" aria-hidden="true">
              ▤
            </span>
            <div>
              <p className="stat__value">{stats.total}</p>
              <p className="stat__label">Courses</p>
            </div>
          </div>
          <div className="stat">
            <span className="stat__icon stat__icon--teal" aria-hidden="true">
              ◉
            </span>
            <div>
              <p className="stat__value">{count.format(stats.students)}</p>
              <p className="stat__label">Students enrolled</p>
            </div>
          </div>
          <div className="stat">
            <span className="stat__icon stat__icon--amber" aria-hidden="true">
              $
            </span>
            <div>
              <p className="stat__value">{stats.total ? money.format(stats.avgPrice) : "—"}</p>
              <p className="stat__label">Average price</p>
            </div>
          </div>
          <div className="stat">
            <span className="stat__icon stat__icon--rose" aria-hidden="true">
              ◈
            </span>
            <div>
              <p className="stat__value">{stats.categories}</p>
              <p className="stat__label">Categories</p>
            </div>
          </div>
        </section>

        {loadError && (
          <div className="banner" role="alert">
            <div>
              <strong>Could not load courses.</strong> {loadError}
              <p className="banner__hint">
                The API is expected at <code>{api.baseUrl}</code>. Make sure it is running and that
                this origin is allowed by <code>CLIENT_URL</code>.
              </p>
            </div>
            <button type="button" className="btn btn--ghost" onClick={() => refresh()}>
              Retry
            </button>
          </div>
        )}

        <section className="toolbar" aria-label="Filter and sort courses">
          <label className="search">
            <span className="sr-only">Search courses</span>
            <span className="search__icon" aria-hidden="true">
              ⌕
            </span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by title, instructor or category…"
            />
          </label>

          <label className="select">
            <span className="sr-only">Filter by category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="select">
            <span className="sr-only">Sort courses</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="newest">Newest first</option>
              <option value="popular">Most enrolled</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="title">Title A–Z</option>
            </select>
          </label>

          <span className="toolbar__count">
            {visibleCourses.length} of {courses.length} courses
          </span>
        </section>

        <section aria-live="polite" aria-busy={loading}>
          {loading ? (
            <div className="grid" aria-label="Loading courses">
              {[0, 1, 2].map((item) => (
                <div key={item} className="card card--skeleton" />
              ))}
            </div>
          ) : visibleCourses.length === 0 ? (
            <div className="empty">
              <div className="empty__icon" aria-hidden="true">
                {courses.length === 0 ? "📚" : "🔍"}
              </div>
              <h2>{courses.length === 0 ? "No courses yet" : "No matching courses"}</h2>
              <p>
                {courses.length === 0
                  ? "Add your first course and it will appear here instantly."
                  : "Try a different search term, category or sort order."}
              </p>
              {courses.length === 0 ? (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => setFormState({ mode: "create" })}
                >
                  Add your first course
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => {
                    setQuery("");
                    setCategory("all");
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid">
              {visibleCourses.map((course) => (
                <CourseCard
                  key={course._id}
                  course={course}
                  onEdit={() => setFormState({ mode: "edit", course })}
                  onDelete={() => setDeleteTarget(course)}
                />
              ))}
            </div>
          )}
        </section>

        {isFiltered && courses.length > 0 && visibleCourses.length > 0 && (
          <p className="filterHint">
            Showing {visibleCourses.length} filtered {visibleCourses.length === 1 ? "course" : "courses"}.
          </p>
        )}
      </main>

      <footer className="footer">
        <span>CourseHub · CSE343 Web Development — Lab 10 bonus</span>
        <span>
          API: <code>{api.baseUrl}</code>
        </span>
      </footer>

      {formState && (
        <CourseFormModal
          mode={formState.mode}
          initialCourse={formState.course}
          categories={categories}
          onClose={() => setFormState(null)}
          onSave={handleSave}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete this course?"
          message={`“${deleteTarget.title}” will be removed permanently from MongoDB.`}
          confirmLabel={deleting ? "Deleting…" : "Delete course"}
          busy={deleting}
          onCancel={() => {
            if (!deleting) setDeleteTarget(null);
          }}
          onConfirm={handleDelete}
        />
      )}

      <div className="toastRegion" aria-live="polite">
        {toast && (
          <div key={toast.id} className={`toast toast--${toast.tone}`} role="status">
            <span className="toast__icon" aria-hidden="true">
              {toast.tone === "error" ? "!" : "✓"}
            </span>
            {toast.message}
          </div>
        )}
      </div>
    </div>
  );
}
