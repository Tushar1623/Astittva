import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Briefcase,
  MapPin,
  Clock,
  ArrowLeft,
  ArrowRight,
  Share2,
  CheckCircle2,
  Building,
  Sparkles,
  IndianRupee,
  Calendar,
  Award,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import Seo from "@/components/Seo";
import { buildBreadcrumbSchema } from "@/lib/seoConfig";
import api from "@/lib/api";
import { toast } from "sonner";

export default function JobDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchJobDetail() {
      try {
        setLoading(true);
        setError("");
        const res = await api.get(`/jobs/${slug}`);
        if (isMounted) {
          setJob(res.data);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Failed to load job details:", err);
          setError(
            err.response?.status === 404
              ? "This job opening is either filled, archived, or no longer available."
              : "Unable to load job vacancy details. Please try again later."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (slug) fetchJobDetail();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: `${job?.title || "Career Opening"} | Astittva`,
          text: `Explore this career opportunity at Astittva Marketing in Kolkata: ${job?.title}`,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Job link copied to clipboard!");
    }
  };

  // Build Schema.org JobPosting Structured Data JSON-LD
  const generateJobPostingSchema = () => {
    if (!job) return null;

    const baseSalary =
      job.salaryRange?.isDisclosed && job.salaryRange?.min > 0
        ? {
            "@type": "MonetaryAmount",
            currency: job.salaryRange.currency || "INR",
            value: {
              "@type": "QuantitativeValue",
              minValue: job.salaryRange.min,
              maxValue: job.salaryRange.max || job.salaryRange.min,
              unitText: job.salaryRange.period === "monthly" ? "MONTH" : "YEAR",
            },
          }
        : undefined;

    return {
      "@context": "https://schema.org/",
      "@type": "JobPosting",
      title: job.title,
      description: job.description || `${job.title} at Astittva Marketing Kolkata`,
      identifier: {
        "@type": "PropertyValue",
        name: "Astittva Marketing",
        value: job.id || job._id,
      },
      datePosted: job.postedAt || job.createdAt || new Date().toISOString(),
      validThrough:
        job.expiresAt ||
        new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      employmentType:
        job.employmentType === "Part-time"
          ? "PART_TIME"
          : job.employmentType === "Contract"
          ? "CONTRACTOR"
          : job.employmentType === "Internship"
          ? "INTERN"
          : "FULL_TIME",
      hiringOrganization: {
        "@type": "Organization",
        name: "Astittva Marketing",
        sameAs: "https://astittva.in",
        logo: "https://astittva.in/images/brand-logo.png",
      },
      jobLocation: {
        "@type": "Place",
        address: {
          "@type": "PostalAddress",
          streetAddress: "PS IXL Building, 5th Floor, Room 511, Biswa Bangla Sarani, Atghara, New Town",
          addressLocality: "Kolkata",
          addressRegion: "West Bengal",
          postalCode: "700136",
          addressCountry: "IN",
        },
      },
      jobLocationType: job.workplaceType === "Remote" ? "TELECOMMUTE" : undefined,
      applicantLocationRequirements:
        job.workplaceType === "Remote"
          ? {
              "@type": "Country",
              name: "India",
            }
          : undefined,
      baseSalary,
      responsibilities: Array.isArray(job.responsibilities)
        ? job.responsibilities.join("; ")
        : undefined,
      qualifications: Array.isArray(job.requirements)
        ? job.requirements.join("; ")
        : undefined,
      experienceRequirements: {
        "@type": "OccupationalExperienceRequirements",
        monthsOfExperience: (job.experienceMinYears || 2) * 12,
      },
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF8F4] text-[#201B15] pt-32 pb-20 flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#8A501C] border-t-transparent mb-4" />
        <p className="text-xs font-mono uppercase tracking-widest text-[#8A501C]">Loading Position Details…</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-[#FFF8F4] text-[#201B15] pt-32 pb-20 px-4 max-w-xl mx-auto text-center">
        <div className="bg-white border border-[#DAC1BF] rounded-xl p-8 shadow-xs">
          <Briefcase className="w-10 h-10 text-[#8A501C]/40 mx-auto mb-3" />
          <h1 className="text-xl font-serif-display text-[#201B15] mb-2 font-medium">Opening Not Available</h1>
          <p className="text-sm text-[#544341] mb-6 font-light">{error || "This vacancy could not be found."}</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/careers/jobs"
              className="btn-outline text-xs w-full sm:w-auto"
            >
              Browse All Openings
            </Link>
            <Link
              to="/career"
              className="btn-primary text-xs w-full sm:w-auto"
            >
              General Application
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const jobSchema = generateJobPostingSchema();

  return (
    <div className="min-h-screen bg-[#FFF8F4] text-[#201B15] pt-28 pb-20">
      <Seo
        title={`${job.title} | Career Openings | Astittva Kolkata`}
        description={job.description ? job.description.slice(0, 160) : `Apply for ${job.title} at Astittva Marketing Kolkata.`}
        path={`/careers/jobs/${job.slug}`}
        schema={[
          jobSchema,
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Job Openings", path: "/careers/jobs" },
            { name: job.title, path: `/careers/jobs/${job.slug}` },
          ]),
        ]}
      />

      <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-4">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            to="/careers/jobs"
            className="inline-flex items-center gap-2 text-xs text-[#8A501C] hover:text-[#4B0F0F] font-semibold uppercase tracking-[0.12em] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to All Positions
          </Link>
        </div>

        {/* Hero Card */}
        <div className="bg-white border border-[#DAC1BF] rounded-xl p-6 sm:p-10 mb-8 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {job.isFeatured && (
                  <span className="px-3 py-1 rounded-[4px] text-[11px] font-mono tracking-wider uppercase bg-[#8A501C]/15 border border-[#8A501C]/30 text-[#8A501C] font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3" /> Featured Role
                  </span>
                )}
                <span className="px-3 py-1 rounded-[4px] text-[11px] font-mono tracking-wider uppercase bg-[#FFF8F4] border border-[#DAC1BF] text-[#544341] font-medium">
                  {job.department}
                </span>
                <span className="px-3 py-1 rounded-[4px] text-[11px] font-mono tracking-wider uppercase bg-[#FFF8F4] border border-[#DAC1BF] text-[#544341] font-medium">
                  {job.employmentType}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-serif-display font-medium text-[#201B15] tracking-tight mb-4">
                {job.title}
              </h1>

              {/* Quick Info Grid */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#544341]">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#8A501C] shrink-0" />
                  <span>{job.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-[#8A501C] shrink-0" />
                  <span>{job.workplaceType}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#8A501C] shrink-0" />
                  <span>
                    {job.experienceMinYears && job.experienceMaxYears
                      ? `${job.experienceMinYears} - ${job.experienceMaxYears} Years Experience`
                      : job.experienceLevel}
                  </span>
                </div>
                {job.salaryRange?.isDisclosed && job.salaryRange?.min > 0 && (
                  <div className="flex items-center gap-2 text-[#8A501C] font-semibold">
                    <IndianRupee className="w-4 h-4 shrink-0" />
                    <span>
                      ₹{(job.salaryRange.min / 100000).toFixed(1)}L - ₹{(job.salaryRange.max / 100000).toFixed(1)}L PA
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Action CTAs */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <Link
                to={`/careers/jobs/${job.slug}/apply`}
                className="btn-primary"
              >
                Apply For This Position <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleShare}
                className="btn-outline"
              >
                <Share2 className="w-4 h-4" /> Share Position
              </button>
            </div>
          </div>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            {/* Role Overview */}
            {job.description && (
              <div className="bg-white border border-[#DAC1BF] rounded-xl p-6 sm:p-8 shadow-xs">
                <h2 className="text-xl font-serif-display text-[#201B15] mb-4 flex items-center gap-2 font-medium">
                  <Award className="w-5 h-5 text-[#8A501C]" /> Role Overview
                </h2>
                <div className="text-sm sm:text-base text-[#544341] leading-relaxed font-light whitespace-pre-line space-y-4">
                  {job.description}
                </div>
              </div>
            )}

            {/* Key Responsibilities */}
            {Array.isArray(job.responsibilities) && job.responsibilities.length > 0 && (
              <div className="bg-white border border-[#DAC1BF] rounded-xl p-6 sm:p-8 shadow-xs">
                <h2 className="text-xl font-serif-display text-[#201B15] mb-4 flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-5 h-5 text-[#8A501C]" /> Key Responsibilities
                </h2>
                <ul className="space-y-3 text-sm sm:text-base text-[#544341] font-light">
                  {job.responsibilities.map((resp, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#8A501C] mt-2.5 shrink-0" />
                      <span>{resp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Requirements & Qualifications */}
            {Array.isArray(job.requirements) && job.requirements.length > 0 && (
              <div className="bg-white border border-[#DAC1BF] rounded-xl p-6 sm:p-8 shadow-xs">
                <h2 className="text-xl font-serif-display text-[#201B15] mb-4 flex items-center gap-2 font-medium">
                  <Briefcase className="w-5 h-5 text-[#8A501C]" /> Candidate Requirements
                </h2>
                <ul className="space-y-3 text-sm sm:text-base text-[#544341] font-light">
                  {job.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#8A501C] mt-2.5 shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Benefits & Perks */}
            {Array.isArray(job.benefits) && job.benefits.length > 0 && (
              <div className="bg-white border border-[#DAC1BF] rounded-xl p-6 sm:p-8 shadow-xs">
                <h2 className="text-xl font-serif-display text-[#201B15] mb-4 flex items-center gap-2 font-medium">
                  <Sparkles className="w-5 h-5 text-[#8A501C]" /> What We Offer
                </h2>
                <ul className="space-y-3 text-sm sm:text-base text-[#544341] font-light">
                  {job.benefits.map((ben, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#8A501C] mt-2.5 shrink-0" />
                      <span>{ben}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Apply Card */}
            <div className="bg-white border border-[#DAC1BF] rounded-xl p-6 sm:p-7 text-center shadow-xs">
              <h3 className="text-xl font-serif-display text-[#201B15] mb-2 font-medium">Ready to Apply?</h3>
              <p className="text-xs sm:text-sm text-[#544341] leading-relaxed mb-6 font-light">
                Submit your CV and portfolio directly to our talent acquisition team. We typically respond within 3 business days.
              </p>
              <Link
                to={`/careers/jobs/${job.slug}/apply`}
                className="btn-primary w-full"
              >
                Apply For This Role <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* At a Glance Box */}
            <div className="bg-white border border-[#DAC1BF] rounded-xl p-6 space-y-4 text-xs">
              <h4 className="text-xs font-mono uppercase tracking-widest text-[#8A501C] border-b border-[#DAC1BF] pb-2 font-semibold">
                Position Snapshot
              </h4>

              <div className="flex items-center justify-between">
                <span className="text-[#544341]">Department</span>
                <span className="text-[#201B15] font-medium">{job.department}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#544341]">Work Location</span>
                <span className="text-[#201B15] font-medium">{job.location}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#544341]">Arrangement</span>
                <span className="text-[#201B15] font-medium">{job.workplaceType}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#544341]">Employment</span>
                <span className="text-[#201B15] font-medium">{job.employmentType}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#544341]">Experience</span>
                <span className="text-[#201B15] font-medium">
                  {job.experienceMinYears && job.experienceMaxYears
                    ? `${job.experienceMinYears} - ${job.experienceMaxYears} Yrs`
                    : job.experienceLevel}
                </span>
              </div>
              {job.salaryRange?.isDisclosed && job.salaryRange?.min > 0 && (
                <div className="flex items-center justify-between text-[#8A501C] font-semibold">
                  <span>Compensation</span>
                  <span>₹{(job.salaryRange.min / 100000).toFixed(1)}L - ₹{(job.salaryRange.max / 100000).toFixed(1)}L</span>
                </div>
              )}
            </div>

            {/* Advisory Practice Highlights */}
            <div className="bg-white border border-[#DAC1BF] rounded-xl p-6 text-xs text-[#544341] space-y-3">
              <div className="flex items-center gap-2 text-[#8A501C] font-semibold uppercase tracking-wider text-[11px]">
                <ShieldCheck className="w-4 h-4" /> Why Astittva?
              </div>
              <p className="leading-relaxed">
                We represent Kolkata&apos;s most prestigious residential enclaves in New Town, Rajarhat, and EM Bypass.
              </p>
              <p className="leading-relaxed">
                Consultants enjoy clear commission structures, marketing back-office support, verified developer mandates, and professional executive training.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
