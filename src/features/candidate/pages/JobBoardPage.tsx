import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { JobBoardHeader } from "../components/JobBoardHeader";
import { SearchField } from "../components/SearchField";
import { FilterDropdown } from "../components/Filterdropdown";
import { JobCard, JobCardSkeleton } from "../components/JobCard";
import { EmptyJobBoardState } from "../components/EmptyJobBoardState";
import { NoResultsState } from "../components/NoFilterResult";
import { useJobBoardFilters } from "../hooks/useJobBoardFilters";
import { useAppliedJobIds } from "../hooks/useAppliedJobIds";
import type { JobBoardListing } from "../types/jobBoard";

export function JobBoardPage() {
    const navigate = useNavigate();
    const { getSubmissionUrlForJob } = useAppliedJobIds();
    const {
        isLoading,
        isSearching,
        totalJobs,
        isCandidate,
        filteredJobs,
        filters,
        filterOptions,
        hasActiveFilters,
        updateFilter,
        clearFilters,
        hasNextPage,
        isFetchingNextPage,
        fetchNextPage,
    } = useJobBoardFilters();

    // Loads the next page when the sentinel below the grid scrolls into view.
    const sentinelRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel || !hasNextPage) return;
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting && !isFetchingNextPage) fetchNextPage();
            },
            { rootMargin: "400px" },
        );
        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [hasNextPage, isFetchingNextPage, fetchNextPage, isLoading, isSearching, filteredJobs.length]);

    function handleApply(job: JobBoardListing) {
        navigate(`/job-board/${job.id}`);
    }

    return (
        <div className="min-h-screen w-full bg-neutral-50">
            <JobBoardHeader />

            <main className="mx-auto flex w-full max-w-300 flex-col gap-6 px-4 pb-12 sm:px-5 pt-28 lg:pt-32 lg:px-0">
                <div className="flex flex-col">
                    <h1 className="text-[32px] leading-[1.2] text-black sm:text-[48px] sm:leading-14.5 sm:tracking-[-0.48px]">
                        Find your next role
                    </h1>
                    
                </div>

                <div className="flex w-full flex-wrap items-center gap-4 sm:gap-6">
                    <SearchField
                        className="sm:min-w-60 sm:w-auto sm:flex-1"
                        value={filters.search}
                        onChange={(value) => updateFilter("search", value)}
                        placeholder="Search by job title, role, location, or keyword"
                    />

                    <div className="-mx-4 flex w-[calc(100%+2rem)] items-center gap-3 overflow-x-auto px-4 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:ml-auto sm:w-auto sm:flex-wrap sm:justify-end sm:overflow-visible sm:px-0 sm:py-0">
                        <FilterDropdown
                            prefix="Sort: "
                            allLabel="Recommended"
                            options={filterOptions.sort}
                            selectedValue={filters.sort}
                            onSelect={(value) => updateFilter("sort", value)}
                        />
                        {isCandidate && (
                            <FilterDropdown
                                allLabel="Application Status"
                                options={filterOptions.appliedStatus}
                                selectedValue={filters.appliedStatus}
                                onSelect={(value) => updateFilter("appliedStatus", value)}
                            />
                        )}
                        <FilterDropdown
                            allLabel="All Locations"
                            options={filterOptions.location}
                            selectedValue={filters.location}
                            onSelect={(value) => updateFilter("location", value)}
                        />
                        <FilterDropdown
                            allLabel="All Employment Types"
                            options={filterOptions.employmentType}
                            selectedValue={filters.employmentType}
                            onSelect={(value) => updateFilter("employmentType", value)}
                        />
                        <FilterDropdown
                            allLabel="Any Salary"
                            options={filterOptions.salaryBucket}
                            selectedValue={filters.salaryBucket}
                            onSelect={(value) => updateFilter("salaryBucket", value)}
                        />
                    </div>

                    <button
                        type="button"
                        onClick={clearFilters}
                        disabled={!hasActiveFilters}
                        className="w-full cursor-pointer text-right text-sm text-primary-500 transition-colors hover:text-primary-700 hover:underline disabled:cursor-default disabled:opacity-40"
                    >
                        Clear filters
                    </button>
                </div>

                {(isLoading || isSearching) && (
                    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <JobCardSkeleton key={index} />
                        ))}
                    </div>
                )}

                {!isLoading && !isSearching && totalJobs === 0 && <EmptyJobBoardState />}

                {!isLoading && !isSearching && totalJobs > 0 && filteredJobs.length === 0 && (
                    <NoResultsState onClearFilters={clearFilters} />
                )}

                {!isLoading && !isSearching && filteredJobs.length > 0 && (
                    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredJobs.map((job) => (
                            <JobCard
                                key={job.id}
                                job={job}
                                isApplied={job.isApplied === true}
                                submissionUrl={getSubmissionUrlForJob(job.id)}
                                onApply={handleApply}
                                onViewSubmission={(j) => navigate(getSubmissionUrlForJob(j.id))}
                            />
                        ))}
                    </div>
                )}

                {!isLoading && !isSearching && filteredJobs.length > 0 && (
                    <div ref={sentinelRef} className="flex h-10 items-center justify-center text-[14px] text-neutral-500">
                        {isFetchingNextPage ? "Loading more roles…" : null}
                    </div>
                )}
            </main>
        </div>
    );
}

export default JobBoardPage;
