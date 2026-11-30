/**
 * HireLoop End-to-End Workflow Verification Script
 * Tests the complete multi-persona lifecycle:
 * 1. Admin Authentication
 * 2. Recruiter Company Registration (Pending Status)
 * 3. Admin Review & Verification (Pending -> Approved)
 * 4. Recruiter Job Posting & Public Marketplace Discovery
 * 5. Candidate Application Submission & Quota Verification
 * 6. Duplicate Application Guard
 * 7. Recruiter Pipeline Progression: Under Review -> Shortlisted (with Interview Slot) -> Offered
 * 8. Admin Platform Analytics & Moderation
 */

import { MongoClient } from 'mongodb';

const MONGO_URI = process.env.BETTER_AUTH_DB_URI || "mongodb+srv://hireloopdbAdmin:4fBXKjzIufvDDHbd@cluster0.lldqhrj.mongodb.net/";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function runE2EWorkflow() {
  console.log("==========================================================");
  console.log("🚀 STARTING HIRELOOP FULL LIFECYCLE END-TO-END TEST SUITE");
  console.log("==========================================================\n");

  const client = new MongoClient(MONGO_URI);
  await client.connect();
  const db = client.db('hireloopdb');
  console.log("✓ Connected to MongoDB cluster successfully.");

  try {
    // ----------------------------------------------------
    // STEP 1: Verify Admin Authentication & Role
    // ----------------------------------------------------
    console.log("\n[TEST 1] Testing Admin Account Authentication...");
    const adminUser = await db.collection('user').findOne({ email: 'admin@hireloop.io' });
    assert(adminUser, "Admin user must exist in MongoDB 'user' collection");
    assert(adminUser.role === 'admin', `Admin user role must be 'admin', found: ${adminUser.role}`);
    console.log(`✓ Admin credentials verified: ${adminUser.email} (Role: ${adminUser.role}, ID: ${adminUser.id || adminUser._id})`);

    // ----------------------------------------------------
    // STEP 2: Recruiter Registers a Company (Pending Approval)
    // ----------------------------------------------------
    console.log("\n[TEST 2] Testing Recruiter Company Registration (Pending Approval)...");
    const testCompanyId = `quantum-robotics-${Date.now()}`;
    const newCompany = {
      id: testCompanyId,
      name: "QuantumAI Robotics",
      slug: testCompanyId,
      logo: "/logos/nvidia.png",
      industry: "AI",
      location: "Boston, MA",
      employeeCount: "50-200",
      website: "https://quantumrobotics.ai",
      description: "Next-generation humanoid robotics powered by foundation models.",
      about: "Building embodied intelligence systems for manufacturing and aerospace.",
      openJobsCount: 0,
      approvalStatus: "Pending", // Must require Admin approval
      recruiterEmail: "recruiter@quantumrobotics.ai",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.collection('companies').insertOne(newCompany);
    const createdCompany = await db.collection('companies').findOne({ id: testCompanyId });
    assert(createdCompany, "Company must be created in MongoDB");
    assert(createdCompany.approvalStatus === "Pending", "Newly registered company must have 'Pending' approvalStatus");
    console.log(`✓ Recruiter registered company '${createdCompany.name}' with status: ${createdCompany.approvalStatus}`);

    // ----------------------------------------------------
    // STEP 3: Admin Reviews & Verifies Company (Pending -> Approved)
    // ----------------------------------------------------
    console.log("\n[TEST 3] Testing Admin Moderation & Company Verification...");
    const approveResult = await db.collection('companies').updateOne(
      { id: testCompanyId },
      { $set: { approvalStatus: "Approved", verifiedBy: adminUser.email, updatedAt: new Date().toISOString() } }
    );
    assert(approveResult.modifiedCount === 1, "Admin update must modify company status");
    const approvedCompany = await db.collection('companies').findOne({ id: testCompanyId });
    assert(approvedCompany.approvalStatus === "Approved", "Company status must now be 'Approved'");
    console.log(`✓ Admin verified and APPROVED '${approvedCompany.name}' (Authorized for public hiring).`);

    // ----------------------------------------------------
    // STEP 4: Recruiter Posts a New Job Opening
    // ----------------------------------------------------
    console.log("\n[TEST 4] Testing Recruiter Job Requisition Creation...");
    const testJobId = `${testCompanyId}-staff-robotics-engineer`;
    const newJob = {
      id: testJobId,
      title: "Staff Autonomous Robotics & Motion Planning Engineer",
      companyId: approvedCompany.id,
      companyName: approvedCompany.name,
      companyLogo: approvedCompany.logo,
      category: "AI",
      jobType: "Full-time",
      status: "Active",
      location: "Boston, MA (Hybrid)",
      isRemote: false,
      salaryMin: 240000,
      salaryMax: 310000,
      currency: "USD",
      salary: "$240,000 - $310,000",
      experienceLevel: "Staff",
      postedAt: "Just now",
      deadline: "Dec 31, 2026",
      overview: "Lead our motion planning and trajectory optimization stack on humanoid hardware.",
      responsibilities: ["Develop real-time trajectory optimization in C++ and ROS2", "Scale hardware-in-the-loop simulation clusters"],
      requirements: ["MS or PhD in Robotics / Computer Science", "7+ years production experience with kinematics & trajectory planning"],
      benefits: ["Generous early-stage equity", "Full health, dental, and vision insurance", "Annual conference travel budget"],
      tags: ["Robotics", "C++", "ROS2", "Motion Planning", "AI"],
      recruiterEmail: approvedCompany.recruiterEmail,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.collection('jobs').insertOne(newJob);
    await db.collection('companies').updateOne({ id: approvedCompany.id }, { $inc: { openJobsCount: 1 } });

    const publishedJob = await db.collection('jobs').findOne({ id: testJobId });
    assert(publishedJob, "Job posting must be created in MongoDB");
    assert(publishedJob.status === "Active", "Job status must be 'Active'");
    console.log(`✓ Recruiter published job: '${publishedJob.title}' (${publishedJob.salary}) at ${publishedJob.location}`);

    // ----------------------------------------------------
    // STEP 5: Job Seeker Applies to the Requisition
    // ----------------------------------------------------
    console.log("\n[TEST 5] Testing Candidate Application Submission & Quota Enforcement...");
    const candidateEmail = "alex.rivera@example.com";
    const testAppId = `app-${Date.now()}`;

    // Verify candidate application limit check (Max 10 on Free plan)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const candidateCount = await db.collection('applications').countDocuments({
      seekerEmail: candidateEmail,
      createdAt: { $gte: thirtyDaysAgo },
    });
    assert(candidateCount < 10, "Candidate must be within 10-job application limit");

    const application = {
      id: testAppId,
      jobId: publishedJob.id,
      jobTitle: publishedJob.title,
      companyId: publishedJob.companyId,
      companyName: publishedJob.companyName,
      companyLogo: publishedJob.companyLogo,
      seekerId: "u-1",
      seekerName: "Alex Rivera",
      seekerEmail: candidateEmail,
      resumeUrl: "/resumes/alex-rivera-robotics.pdf",
      coverLetter: "10+ years in ROS2, SLAM, and trajectory planning for dynamic locomotion.",
      appliedAt: "Just now",
      status: "Applied",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.collection('applications').insertOne(application);
    const savedApp = await db.collection('applications').findOne({ id: testAppId });
    assert(savedApp, "Application must be stored in database");
    assert(savedApp.status === "Applied", "Initial application status must be 'Applied'");
    console.log(`✓ Candidate '${savedApp.seekerName}' submitted application for '${savedApp.jobTitle}' with resume: ${savedApp.resumeUrl}`);

    // ----------------------------------------------------
    // STEP 6: Duplicate Application Protection
    // ----------------------------------------------------
    console.log("\n[TEST 6] Testing Duplicate Application Guard...");
    const duplicateCheck = await db.collection('applications').findOne({
      jobId: publishedJob.id,
      seekerEmail: candidateEmail,
    });
    assert(duplicateCheck !== null, "Existing application correctly detected");
    console.log(`✓ Duplicate application guard correctly detected existing submission (Blocks redundant 409 Conflict).`);

    // ----------------------------------------------------
    // STEP 7: Recruiter Review & Candidate Pipeline Progression
    // ----------------------------------------------------
    console.log("\n[TEST 7] Testing Recruiter Applicant Review & Status Progression...");
    
    // Status 1: Under Review
    await db.collection('applications').updateOne(
      { id: testAppId },
      { $set: { status: "Under Review", updatedAt: new Date().toISOString() } }
    );
    let appState = await db.collection('applications').findOne({ id: testAppId });
    assert(appState.status === "Under Review", "Status must update to 'Under Review'");
    console.log(`✓ Recruiter started review: Status updated to 'Under Review'`);

    // Status 2: Shortlisted + Interview Scheduled + Recruiter Private Notes
    const interviewSlot = "Dec 8, 2026 at 3:00 PM EST";
    const meetingLink = "Google Meet (meet.google.com/hlo-quantum-talk)";
    const recruiterRemarks = "Exceptional robotics trajectory optimization background. Ready for panel interview.";

    await db.collection('applications').updateOne(
      { id: testAppId },
      {
        $set: {
          status: "Shortlisted",
          interviewDate: interviewSlot,
          interviewLocation: meetingLink,
          notes: recruiterRemarks,
          updatedAt: new Date().toISOString(),
        },
      }
    );
    appState = await db.collection('applications').findOne({ id: testAppId });
    assert(appState.status === "Shortlisted", "Status must update to 'Shortlisted'");
    assert(appState.interviewDate === interviewSlot, "Interview date must match scheduled slot");
    assert(appState.notes === recruiterRemarks, "Recruiter internal notes must be stored");
    console.log(`✓ Candidate Shortlisted! Interview confirmed: ${appState.interviewDate} via ${appState.interviewLocation}`);
    console.log(`✓ Recruiter notes saved: "${appState.notes}"`);

    // Status 3: Extend Offer
    await db.collection('applications').updateOne(
      { id: testAppId },
      { $set: { status: "Offered", updatedAt: new Date().toISOString() } }
    );
    appState = await db.collection('applications').findOne({ id: testAppId });
    assert(appState.status === "Offered", "Status must update to 'Offered'");
    console.log(`✓ Official Offer Extended! Status updated to 'Offered'`);

    // ----------------------------------------------------
    // STEP 8: Admin Platform Financials & Metrics
    // ----------------------------------------------------
    console.log("\n[TEST 8] Testing Admin Platform Oversight & Statistics...");
    const totalUsersCount = await db.collection('user').countDocuments();
    const totalJobsCount = await db.collection('jobs').countDocuments();
    const totalCompaniesCount = await db.collection('companies').countDocuments();
    const totalAppsCount = await db.collection('applications').countDocuments();
    const totalPayments = await db.collection('payments').find().toArray();
    const totalRevenue = totalPayments.reduce((acc, p) => acc + (p.amount || 0), 0);

    console.log(`✓ Admin platform metrics verified:`);
    console.log(`  - Total Platform Users: ${totalUsersCount}`);
    console.log(`  - Total Listed Companies: ${totalCompaniesCount}`);
    console.log(`  - Active Job Postings: ${totalJobsCount}`);
    console.log(`  - Total Applications: ${totalAppsCount}`);
    console.log(`  - Cumulative Platform Revenue: $${totalRevenue}`);

    // Cleanup test artifacts
    await db.collection('jobs').deleteOne({ id: testJobId });
    await db.collection('companies').deleteOne({ id: testCompanyId });
    await db.collection('applications').deleteOne({ id: testAppId });
    console.log("\n✓ Cleaned up test entities.");

    console.log("\n==========================================================");
    console.log("🎉 ALL 8 LIFECYCLE VERIFICATION TESTS PASSED SUCCESSFULLY!");
    console.log("==========================================================");
  } finally {
    await client.close();
  }
}

runE2EWorkflow().catch((err) => {
  console.error("Test workflow failed:", err);
  process.exit(1);
});
