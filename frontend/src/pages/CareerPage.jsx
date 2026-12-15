import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  ArrowRight,
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  Send,
  UploadCloud,
  Check,
  Clock,
  ShieldCheck,
} from "lucide-react";
import Seo from "@/components/Seo";
import { buildBreadcrumbSchema } from "@/lib/seoConfig";
import api, { formatApiErrorDetail } from "@/lib/api";
import { toast } from "sonner";
import { PHONE_DISPLAY, EMAIL, OFFICE_ADDRESS } from "@/lib/site";

const UPCOMING_ROLES = [
  {
    title: "Senior Luxury Real Estate Consultant",
    dept: "Private Client Advisory",
    exp: "3+ Years",
    loc: "New Town / Rajarhat HQ",
  },
  {
    title: "HNI Relationship Manager",
    dept: "Client Relationship Management",
    exp: "2+ Years",
    loc: "Kolkata",
  },
  {
    title: "Real Estate Content & Brand Strategist",
    dept: "Marketing & Communications",
    exp: "2+ Years",
    loc: "Kolkata (Hybrid)",
  },
  {
    title: "Market Research & Investment Analyst",
    dept: "Research & Valuation Desk",
    exp: "1–3 Years",
    loc: "Kolkata",
  },
];

export default function CareerPage() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    jobTitle: "Senior Luxury Real Estate Consultant",
    department: "Private Client Advisory",
    experience: "3-5 years",
    location: "Kolkata",
    coverLetter: "",
  });
  const [resumeData, setResumeData] = useState(null); // { filename, contentType, base64, size }
  const [readingFile, setReadingFile] = useState(false);
  const [resumeError, setResumeError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [liveJobs, setLiveJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api
      .get("/jobs?limit=6")
      .then((res) => {
        if (isMounted && res.data && Array.isArray(res.data.jobs)) {
          setLiveJobs(res.data.jobs);
        }
      })
      .catch(() => {
        // Soft fallback to empty array
      })
      .finally(() => {
        if (isMounted) setLoadingJobs(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setResumeError("");
    if (!file) {
      setResumeData(null);
      setReadingFile(false);
      return;
    }

    const ext = file.name.split(".").pop().toLowerCase();
    if (!["pdf", "doc", "docx"].includes(ext)) {
      setResumeError("Please upload a PDF, DOC, or DOCX file.");
      setResumeData(null);
      setReadingFile(false);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setResumeError("Resume file size must be less than 10MB.");
      setResumeData(null);
      setReadingFile(false);
      return;
    }

    setReadingFile(true);
    const reader = new FileReader();
    reader.onload = () => {
      setResumeData({
        filename: file.name,
        contentType: file.type || "application/pdf",
        base64: reader.result,
        size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
      });
      setReadingFile(false);
    };
    reader.onerror = () => {
      setResumeError("Failed to read file. Please try again.");
      setReadingFile(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setErrorMsg("");

    if (readingFile) {
      setErrorMsg("Please wait a moment while your resume file is being processed.");
      return;
    }

    if (!form.name.trim()) {
      setErrorMsg("Full name is required.");
      return;
    }
    if (!form.phone.trim() || form.phone.trim().length < 8) {
      setErrorMsg("Please enter a valid phone number.");
      return;
    }
    if (!form.email.trim() || !form.email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!form.jobTitle.trim()) {
      setErrorMsg("Position applying for is required.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        jobTitle: form.jobTitle.trim(),
        department: form.department.trim(),
        experience: form.experience.trim(),
        location: form.location.trim(),
        coverLetter: form.coverLetter.trim(),
        source: "career-portal",
        ...(resumeData ? { resume: resumeData } : {}),
      };

      const res = await api.post("/leads/career", payload);
      if (!res.data || typeof res.data !== "object" || (!res.data.ok && !res.data.id)) {
        throw new Error("Unexpected server response. Please try submitting again.");
      }
      setSubmitted(true);
      toast.success("Application submitted successfully. Our talent acquisition team will review your profile.");
    } catch (err) {
      const msg =
        formatApiErrorDetail(err.response?.data?.detail) ||
        err.message ||
        "Failed to submit application. Please try again.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8F4] text-[#201B15]">
      <Seo
        title="Careers at Astittva Marketing | Real Estate Jobs Kolkata"
        description="Explore real estate career opportunities with Astittva Marketing in Kolkata. Join our property advisory and consultancy team in New Town and Rajarhat."
        path="/career"
        schema={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Careers", path: "/career" },
        ])}
      />

      {/* ===================== OPENINGS SECTION ===================== */}
      <section className="pt-28 sm:pt-32 pb-12 sm:pb-16 bg-[#FFF8F4] border-b border-[#DAC1BF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Editorial Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-8 border-b border-[#DAC1BF]">
            <div className="max-w-2xl flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-0.5 bg-[#C9854C]" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A501C]">
                  {liveJobs.length > 0 ? "Current Opportunities" : "Careers at Astittva"}
                </span>
              </div>
              <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-[42px] lg:leading-[1.15] font-semibold text-[#201B15]">
                {liveJobs.length > 0 ? "Active Vacancies in Kolkata" : "Open Roles in Kolkata"}
              </h1>
              <p className="text-sm sm:text-base text-[#544341] leading-relaxed">
                Join our WBRERA-registered advisory practice in New Town &amp; Rajarhat. Browse open positions or submit your profile directly to our hiring desk.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/careers/jobs"
                className="inline-flex items-center gap-2 px-5 py-3 rounded bg-[#8A501C] hover:bg-[#C9854C] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                <Briefcase className="w-4 h-4" />
                <span>All Vacancies</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <a
                href="#apply-early"
                className="inline-flex items-center gap-2 px-5 py-3 rounded border border-[#2C0002] bg-white hover:bg-[#FDF2E7] text-[#2C0002] text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                <span>Submit Profile</span>
              </a>
            </div>
          </div>

          {/* Vacancies Grid */}
          {loadingJobs ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-32 rounded-xl bg-white border border-[#DAC1BF] animate-pulse p-6"
                />
              ))}
            </div>
          ) : liveJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {liveJobs.map((job) => (
                <article
                  key={job.id || job._id}
                  className="group bg-white rounded-xl border border-[#DAC1BF] hover:border-[#8A501C] transition-colors flex flex-col justify-between overflow-hidden"
                >
                  <div className="p-5 sm:p-6 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-[#1B6B46]/10 text-[#1B6B46] border border-[#1B6B46]/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1B6B46] animate-pulse" />
                        Actively Hiring
                      </span>
                      {job.department && (
                        <span className="text-xs font-semibold text-[#8A501C] uppercase tracking-wider">
                          {job.department}
                        </span>
                      )}
                    </div>

                    <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-[#201B15] group-hover:text-[#8A501C] transition-colors">
                      {job.title}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#544341]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#8A501C]" />
                        {job.location || "Kolkata"}
                      </span>
                      <span>·</span>
                      <span>{job.employmentType || "Full-time"}</span>
                      <span>·</span>
                      <span>
                        {job.experienceLevel ||
                          (job.experienceMin ? `${job.experienceMin}+ years` : "Experience flexible")}
                      </span>
                    </div>
                  </div>

                  <footer className="px-5 sm:px-6 py-3.5 bg-[#FDF2E7] border-t border-[#DAC1BF] flex items-center justify-between">
                    <Link
                      to={`/careers/jobs/${job.slug}`}
                      className="text-xs font-semibold uppercase tracking-wider text-[#544341] hover:text-[#2C0002]"
                    >
                      View Role Details
                    </Link>
                    <Link
                      to={`/careers/jobs/${job.slug}/apply`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#2C0002] hover:bg-[#4B0F0F] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                    >
                      <span>Apply Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </footer>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {UPCOMING_ROLES.map((role) => (
                <article
                  key={role.title}
                  className="bg-white rounded-xl border border-[#DAC1BF] hover:border-[#8A501C] transition-colors flex flex-col justify-between overflow-hidden"
                >
                  <div className="p-5 sm:p-6 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                        {role.dept}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#FDF2E7] text-[#8A501C] border border-[#DAC1BF]">
                        Opening Soon
                      </span>
                    </div>
                    <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-[#201B15]">
                      {role.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#544341]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#8A501C]" />
                        {role.loc}
                      </span>
                      <span>·</span>
                      <span>{role.exp}</span>
                    </div>
                  </div>
                  <footer className="px-5 sm:px-6 py-3 bg-[#FDF2E7] border-t border-[#DAC1BF] flex items-center justify-between">
                    <span className="text-xs text-[#544341]">Rolling early applications open</span>
                    <a
                      href="#apply-early"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          jobTitle: role.title,
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#2C0002] hover:underline"
                    >
                      <span>Express Interest</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </footer>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===================== APPLICATION SPLIT SECTION ===================== */}
      <section id="apply-early" className="py-12 sm:py-16 lg:py-20 bg-[#FDF2E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Hiring Desk Info */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                Express Your Interest
              </span>
              <h2 className="font-serif-display text-2xl sm:text-4xl font-semibold text-[#201B15]">
                Submit your profile to our hiring desk.
              </h2>
              <p className="text-sm sm:text-base text-[#544341] leading-relaxed">
                Our talent acquisition team reviews candidate profiles on a rolling basis for advisory, relationship management, marketing, and research roles.
              </p>
            </div>

            <div className="p-5 sm:p-6 rounded-xl bg-white border border-[#DAC1BF] flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#2C0002] shrink-0 mt-0.5" />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#544341]">Direct Hiring Email</span>
                  <a
                    href={`mailto:${EMAIL}?subject=Career%20Inquiry%20-%20Astittva`}
                    className="text-base font-semibold text-[#2C0002] hover:underline break-all"
                  >
                    {EMAIL}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#DAC1BF]">
                <Phone className="w-5 h-5 text-[#2C0002] shrink-0 mt-0.5" />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#544341]">Office Desk</span>
                  <a
                    href={`tel:${PHONE_DISPLAY.replace(/\s/g, "")}`}
                    className="text-base font-semibold text-[#2C0002] tabular-nums hover:underline"
                  >
                    {PHONE_DISPLAY}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#DAC1BF]">
                <MapPin className="w-5 h-5 text-[#2C0002] shrink-0 mt-0.5" />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#544341]">New Town Headquarters</span>
                  <span className="text-sm text-[#201B15]">
                    {OFFICE_ADDRESS.building}, {OFFICE_ADDRESS.area}, {OFFICE_ADDRESS.city}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 text-sm text-[#544341]">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#2C0002] shrink-0" />
                <span>Rolling profile reviews by senior leadership</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#2C0002] shrink-0" />
                <span>Shortlisted candidates contacted within 3–5 business days</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2C0002] shrink-0" />
                <span>100% confidential candidate screening</span>
              </div>
            </div>
          </div>

          {/* Right Column: Application Form Card */}
          <div className="lg:col-span-7 p-5 sm:p-6 lg:p-8 rounded-2xl bg-white border border-[#DAC1BF]">
            {submitted ? (
              <div className="text-center py-8 flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-full bg-[#1B6B46]/10 border border-[#1B6B46]/25 text-[#1B6B46] flex items-center justify-center mb-1">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-serif-display text-2xl font-semibold text-[#201B15]">
                  Application Received
                </h3>
                <p className="text-sm sm:text-base text-[#544341] max-w-md leading-relaxed">
                  Thank you for your interest in joining Astittva Marketing. Our hiring team will review your profile and reach out if there is an aligned fit.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: "",
                      phone: "",
                      email: "",
                      jobTitle: "Senior Luxury Real Estate Consultant",
                      department: "Private Client Advisory",
                      experience: "3-5 years",
                      location: "Kolkata",
                      coverLetter: "",
                    });
                    setResumeData(null);
                    setReadingFile(false);
                    setResumeError("");
                  }}
                  className="mt-2 px-5 py-2.5 rounded border border-[#DAC1BF] hover:border-[#8A501C] text-xs font-semibold uppercase tracking-wider text-[#2C0002] transition-colors cursor-pointer"
                >
                  Submit Another Application
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-1">
                  <h3 className="font-serif-display text-[22px] font-semibold text-[#201B15]">
                    Candidate Profile &amp; Resume
                  </h3>
                  <p className="text-sm text-[#544341]">
                    Complete your details below and attach your CV (PDF, DOC, or DOCX).
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3 bg-[#FFDAD6]/50 border border-[#BA1A1A]/30 text-[#BA1A1A] text-xs font-medium rounded">
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Full Name *</span>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Ananya Roy"
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Phone Number *</span>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98300 00000"
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Email Address *</span>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="ananya@example.com"
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Current Location *</span>
                    <input
                      type="text"
                      required
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      placeholder="Kolkata / New Town"
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Position Applying For *</span>
                    <input
                      type="text"
                      required
                      value={form.jobTitle}
                      onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                      placeholder="Senior Luxury Real Estate Consultant"
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Department</span>
                    <select
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm focus:border-[#2C0002] focus:outline-none"
                    >
                      <option value="Private Client Advisory">Private Client Advisory</option>
                      <option value="Client Relationship Management">Client Relationship Management</option>
                      <option value="Marketing & Communications">Marketing &amp; Communications</option>
                      <option value="Research & Valuation">Research &amp; Valuation</option>
                      <option value="Operations & Legal">Operations &amp; Legal Liaison</option>
                      <option value="General Management">General Management / Other</option>
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#201B15]">Years of Experience</span>
                  <select
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm focus:border-[#2C0002] focus:outline-none"
                  >
                    <option value="Entry Level (< 1 year)">Entry Level (&lt; 1 year)</option>
                    <option value="1-3 years">1 – 3 years</option>
                    <option value="3-5 years">3 – 5 years</option>
                    <option value="5-10 years">5 – 10 years</option>
                    <option value="10+ years">10+ years (Senior / Leadership)</option>
                  </select>
                </label>

                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#201B15]">
                    Resume / CV Upload (PDF, DOC, DOCX — Max 10MB)
                  </span>
                  <div className="relative border border-dashed border-[#877270] hover:border-[#2C0002] rounded-lg bg-[#FFF8F4] p-5 text-center transition-colors">
                    {resumeData ? (
                      <div className="flex items-center justify-between gap-3 text-left">
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          <CheckCircle2 className="w-5 h-5 text-[#1B6B46] shrink-0" />
                          <div className="truncate">
                            <p className="text-sm font-semibold text-[#201B15] truncate">
                              {resumeData.filename}
                            </p>
                            <p className="text-xs text-[#544341]">
                              {resumeData.size} · Ready to submit
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setResumeData(null)}
                          className="text-xs text-[#BA1A1A] hover:underline shrink-0 font-semibold cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5">
                        <input
                          type="file"
                          id="resume-file-input"
                          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                          onChange={handleFileChange}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        />
                        <UploadCloud className="w-6 h-6 text-[#8A501C]" />
                        <div className="text-sm text-[#544341]">
                          <span className="text-[#2C0002] font-semibold">Click to upload</span> or drag and drop your Resume/CV
                        </div>
                        <p className="text-xs text-[#544341]/80">
                          Supported formats: PDF, DOC, DOCX up to 10MB
                        </p>
                      </div>
                    )}
                  </div>
                  {resumeError && <p className="text-xs text-[#BA1A1A] mt-1">{resumeError}</p>}
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#201B15]">
                    Cover Letter / Specific Notes (Optional)
                  </span>
                  <textarea
                    rows={3}
                    value={form.coverLetter}
                    onChange={(e) => setForm({ ...form, coverLetter: e.target.value })}
                    placeholder="Briefly tell us about your background, career goals, or why you are excited to join Astittva..."
                    className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-[#2C0002] hover:bg-[#4B0F0F] text-white text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>{submitting ? "Submitting Application…" : "Submit Career Application"}</span>
                  {!submitting && <Send className="w-4 h-4" />}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
