import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Map "mo:core/Map";
import Array "mo:core/Array";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

actor {
  public type JobType = {
    #partTime;
    #internship;
    #freelance;
    #fullTime;
  };

  public type Role = {
    #guest;
    #student;
    #employer;
    #admin;
  };

  public type ApplicationStatus = {
    #pending;
    #accepted;
    #rejected;
  };

  public type Job = {
    id : Nat;
    title : Text;
    companyName : Text;
    location : Text;
    jobType : JobType;
    description : Text;
    salary : Text;
    requirements : Text;
    employerId : Principal;
    isActive : Bool;
    postedAt : Time.Time;
  };

  public type Employer = {
    principal : Principal;
    companyName : Text;
    description : Text;
    isVerified : Bool;
    website : Text;
    contactEmail : Text;
    joinedAt : Time.Time;
  };

  public type StudentProfile = {
    principal : Principal;
    name : Text;
    email : Text;
    skills : Text;
    resume : Text;
    university : Text;
    graduationYear : Text;
    joinedAt : Time.Time;
  };

  public type Application = {
    id : Nat;
    jobId : Nat;
    studentPrincipal : Principal;
    status : ApplicationStatus;
    appliedAt : Time.Time;
    coverLetter : Text;
    studentName : Text;
    studentEmail : Text;
  };

  var jobIdCounter = 1;
  var applicationIdCounter = 1;
  let roles = Map.empty<Principal, Role>();
  let jobs = Map.empty<Nat, Job>();
  let employers = Map.empty<Principal, Employer>();
  let students = Map.empty<Principal, StudentProfile>();
  let applications = Map.empty<Nat, Application>();

  module Job {
    public func compareByPostedAt(job1 : Job, job2 : Job) : Order.Order {
      Int.compare(job1.postedAt, job2.postedAt);
    };
  };

  func isVerifiedEmployer(p : Principal) : Bool {
    switch (employers.get(p)) {
      case (null) { false };
      case (?e) { e.isVerified };
    };
  };

  func getRole(p : Principal) : Role {
    switch (roles.get(p)) {
      case (null) { #guest };
      case (?role) { role };
    };
  };

  public query ({ caller }) func getMyRole() : async Role {
    getRole(caller);
  };

  public shared ({ caller }) func setMyRole(newRole : Role) : async () {
    switch (newRole) {
      case (#student) { roles.add(caller, #student) };
      case (#employer) { roles.add(caller, #employer) };
      case (_) { Runtime.trap("Invalid role assignment. Only student or employer roles can be self-assigned.") };
    };
  };

  public shared ({ caller }) func postJob(
    title : Text,
    companyName : Text,
    location : Text,
    jobType : JobType,
    description : Text,
    salary : Text,
    requirements : Text,
  ) : async Nat {
    if (not isVerifiedEmployer(caller)) {
      Runtime.trap("You must be a verified employer to post jobs");
    };

    let newJob : Job = {
      id = jobIdCounter;
      title;
      companyName;
      location;
      jobType;
      description;
      salary;
      requirements;
      employerId = caller;
      isActive = true;
      postedAt = Time.now();
    };

    jobs.add(jobIdCounter, newJob);
    jobIdCounter += 1;
    newJob.id;
  };

  public query ({ caller }) func getJobs() : async [Job] {
    jobs.values().toArray().filter(
      func(j) { j.isActive }
    ).sort(Job.compareByPostedAt);
  };

  public query ({ caller }) func getJobById(id : Nat) : async ?Job {
    jobs.get(id);
  };

  public query ({ caller }) func getMyJobs() : async [Job] {
    jobs.values().toArray().filter(
      func(j) { j.employerId == caller }
    );
  };

  public shared ({ caller }) func deleteJob(id : Nat) : async () {
    switch (jobs.get(id)) {
      case (null) { Runtime.trap("Job not found") };
      case (?j) {
        if (j.employerId != caller) { Runtime.trap("You can only delete your own jobs") };
        jobs.remove(id);
      };
    };
  };

  public shared ({ caller }) func toggleJobActive(id : Nat) : async () {
    switch (jobs.get(id)) {
      case (null) { Runtime.trap("Job not found") };
      case (?j) {
        if (j.employerId != caller) { Runtime.trap("You can only toggle your own jobs") };
        let updatedJob = { j with isActive = not j.isActive };
        jobs.add(id, updatedJob);
      };
    };
  };

  public shared ({ caller }) func registerEmployer(
    companyName : Text,
    description : Text,
    website : Text,
    contactEmail : Text,
  ) : async () {
    let newEmployer : Employer = {
      principal = caller;
      companyName;
      description;
      isVerified = false;
      website;
      contactEmail;
      joinedAt = Time.now();
    };

    employers.add(caller, newEmployer);
    roles.add(caller, #employer);
  };

  public query ({ caller }) func getMyEmployerProfile() : async ?Employer {
    employers.get(caller);
  };

  public query ({ caller }) func getEmployerByPrincipal(p : Principal) : async ?Employer {
    employers.get(p);
  };

  public shared ({ caller }) func saveStudentProfile(
    name : Text,
    email : Text,
    skills : Text,
    resume : Text,
    university : Text,
    graduationYear : Text,
  ) : async () {
    let newProfile : StudentProfile = {
      principal = caller;
      name;
      email;
      skills;
      resume;
      university;
      graduationYear;
      joinedAt = Time.now();
    };

    students.add(caller, newProfile);
    roles.add(caller, #student);
  };

  public query ({ caller }) func getMyStudentProfile() : async ?StudentProfile {
    students.get(caller);
  };

  public shared ({ caller }) func applyToJob(
    jobId : Nat,
    coverLetter : Text,
  ) : async Nat {
    let student = switch (students.get(caller)) {
      case (null) { Runtime.trap("Student profile not found") };
      case (?profile) { profile };
    };

    let jobExists = jobs.containsKey(jobId);
    if (not jobExists) { Runtime.trap("Job does not exist") };

    let newApplication : Application = {
      id = applicationIdCounter;
      jobId;
      studentPrincipal = caller;
      status = #pending;
      appliedAt = Time.now();
      coverLetter;
      studentName = student.name;
      studentEmail = student.email;
    };

    applications.add(applicationIdCounter, newApplication);
    applicationIdCounter += 1;
    newApplication.id;
  };

  public query ({ caller }) func getMyApplications() : async [Application] {
    applications.values().toArray().filter(
      func(a) { a.studentPrincipal == caller }
    );
  };

  public query ({ caller }) func getApplicationsForJob(jobId : Nat) : async [Application] {
    applications.values().toArray().filter(
      func(a) { a.jobId == jobId }
    );
  };

  public shared ({ caller }) func updateApplicationStatus(
    applicationId : Nat,
    status : ApplicationStatus,
  ) : async () {
    switch (applications.get(applicationId)) {
      case (null) { Runtime.trap("Application not found") };
      case (?app) {
        let job = switch (jobs.get(app.jobId)) {
          case (null) { Runtime.trap("Job not found for application") };
          case (?j) { j };
        };

        if (job.employerId != caller) {
          Runtime.trap("You can only update applications for your own jobs");
        };

        let updatedApp = { app with status };
        applications.add(applicationId, updatedApp);
      };
    };
  };

  public shared ({ caller }) func verifyEmployer(p : Principal) : async () {
    if (getRole(caller) != #admin) { Runtime.trap("You are not admin") };
    switch (employers.get(p)) {
      case (null) { Runtime.trap("Employer not found") };
      case (?e) {
        let updatedEmployer = { e with isVerified = true };
        employers.add(p, updatedEmployer);
      };
    };
  };

  public shared ({ caller }) func unverifyEmployer(p : Principal) : async () {
    if (getRole(caller) != #admin) { Runtime.trap("You are not admin") };
    switch (employers.get(p)) {
      case (null) { Runtime.trap("Employer not found") };
      case (?e) {
        let updatedEmployer = { e with isVerified = false };
        employers.add(p, updatedEmployer);
      };
    };
  };

  public shared ({ caller }) func seedData() : async Text {
    roles.clear();
    jobs.clear();
    employers.clear();
    students.clear();
    applications.clear();

    // Set caller as admin
    roles.add(caller, #admin);

    // Add verified employers
    let verifiedEmployers : [(Principal, Employer)] = [
      (Principal.fromText("0x1"), {
        principal = Principal.fromText("0x1");
        companyName = "Tech Innovators";
        description = "Leading software development firm";
        isVerified = true;
        website = "https://techinnovators.com";
        contactEmail = "jobs@techinnovators.com";
        joinedAt = Time.now();
      }),
      (Principal.fromText("0x2"), {
        principal = Principal.fromText("0x2");
        companyName = "HealthFirst";
        description = "Healthcare provider";
        isVerified = true;
        website = "https://healthfirst.com";
        contactEmail = "careers@healthfirst.com";
        joinedAt = Time.now();
      }),
      (Principal.fromText("0x3"), {
        principal = Principal.fromText("0x3");
        companyName = "GreenEnergy";
        description = "Renewable energy company";
        isVerified = true;
        website = "https://greenenergy.com";
        contactEmail = "work@greenenergy.com";
        joinedAt = Time.now();
      }),
    ];
    verifiedEmployers.forEach(
      func((p, e)) {
        employers.add(p, e);
        roles.add(p, #employer);
      }
    );

    // Add diverse jobs
    let sampleJobs : [(Nat, Job)] = [
      (1, {
        id = 1;
        title = "Software Intern";
        companyName = "Tech Innovators";
        location = "NY";
        jobType = #internship;
        description = "Summer internship";
        salary = "$18/hr";
        requirements = "CS student";
        employerId = Principal.fromText("0x1");
        isActive = true;
        postedAt = Time.now();
      }),
      (2, {
        id = 2;
        title = "Caretaker";
        companyName = "HealthFirst";
        location = "TX";
        jobType = #partTime;
        description = "Senior care specialist";
        salary = "$15/hr";
        requirements = "Sympathy";
        employerId = Principal.fromText("0x2");
        isActive = true;
        postedAt = Time.now();
      }),
      (3, {
        id = 3;
        title = "Project Manager";
        companyName = "GreenEnergy";
        location = "TX";
        jobType = #fullTime;
        description = "Lead project teams";
        salary = "$95K";
        requirements = "Management skills";
        employerId = Principal.fromText("0x3");
        isActive = true;
        postedAt = Time.now();
      }),
    ];
    sampleJobs.forEach(
      func((j, job)) { jobs.add(j, job) }
    );

    // Add student profiles
    let sampleStudents : [(Principal, StudentProfile)] = [
      (Principal.fromText("0x4"), {
        principal = Principal.fromText("0x4");
        name = "Alice";
        email = "alice@university.edu";
        skills = "Python, Java";
        resume = "Link to resume";
        university = "State University";
        graduationYear = "2025";
        joinedAt = Time.now();
      }),
      (Principal.fromText("0x5"), {
        principal = Principal.fromText("0x5");
        name = "Bob";
        email = "bob@institute.edu";
        skills = "C++, Problem solving";
        resume = "Link to resume";
        university = "Central Institute";
        graduationYear = "2024";
        joinedAt = Time.now();
      }),
    ];
    sampleStudents.forEach(
      func((p, s)) {
        students.add(p, s);
        roles.add(p, #student);
      }
    );

    "Seed data populated successfully";
  };

  public query ({ caller }) func isAdmin() : async Bool {
    getRole(caller) == #admin;
  };

  public query ({ caller }) func getAllEmployers() : async [Employer] {
    if (getRole(caller) != #admin) { Runtime.trap("You are not admin") };
    employers.values().toArray();
  };
};
