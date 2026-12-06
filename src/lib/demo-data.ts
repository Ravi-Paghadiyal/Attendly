import type {
  AttendanceRecord,
  StudentSessionProfile,
  SubjectMetadata,
} from "@/types/attendance";

export const DEMO_SUBJECTS: SubjectMetadata[] = [
  {
    id: "sub-cs301",
    semesterSubject: "sub-cs301",
    code: "CS301",
    name: "Operating Systems",
    courseId: "demo-course",
    batchId: "demo-batch",
    divisionId: "demo-div-a",
    semesterSlug: "sem-5",
  },
  {
    id: "sub-cs302",
    semesterSubject: "sub-cs302",
    code: "CS302",
    name: "Database Management Systems",
    courseId: "demo-course",
    batchId: "demo-batch",
    divisionId: "demo-div-a",
    semesterSlug: "sem-5",
  },
  {
    id: "sub-cs303",
    semesterSubject: "sub-cs303",
    code: "CS303",
    name: "Computer Networks",
    courseId: "demo-course",
    batchId: "demo-batch",
    divisionId: "demo-div-a",
    semesterSlug: "sem-5",
  },
  {
    id: "sub-ma301",
    semesterSubject: "sub-ma301",
    code: "MA301",
    name: "Discrete Mathematics",
    courseId: "demo-course",
    batchId: "demo-batch",
    divisionId: "demo-div-a",
    semesterSlug: "sem-5",
  },
  {
    id: "sub-hs301",
    semesterSubject: "sub-hs301",
    code: "HS301",
    name: "Software Engineering",
    courseId: "demo-course",
    batchId: "demo-batch",
    divisionId: "demo-div-a",
    semesterSlug: "sem-5",
  },
];

export const DEMO_STUDENT_PROFILE: StudentSessionProfile = {
  name: "Aarav Sharma",
  email: "aarav.sharma@college.edu",
  enrollment: "24CS042",
  isDemo: true,
  subjects: DEMO_SUBJECTS,
};

interface SeedLecture {
  date: string;
  subjectId: string;
  from: string;
  to: string;
  topic: string;
  isPresent: boolean;
  isExtraTopic?: boolean;
}

const DEMO_SEED_LECTURES: SeedLecture[] = [
  // 2026-11-02 (Mon)
  { date: "2026-11-02", subjectId: "sub-cs301", from: "09:00", to: "10:00", topic: "Process States & PCB", isPresent: true },
  { date: "2026-11-02", subjectId: "sub-cs302", from: "10:00", to: "11:00", topic: "ER Modeling & Cardinality", isPresent: true },
  { date: "2026-11-02", subjectId: "sub-ma301", from: "11:15", to: "12:15", topic: "Propositional Logic Equivalences", isPresent: true },
  { date: "2026-11-02", subjectId: "sub-cs303", from: "13:30", to: "14:30", topic: "OSI Model & Encapsulation", isPresent: false },

  // 2026-11-03 (Tue)
  { date: "2026-11-03", subjectId: "sub-cs303", from: "09:00", to: "10:00", topic: "Physical Layer & Line Coding", isPresent: true },
  { date: "2026-11-03", subjectId: "sub-hs301", from: "10:00", to: "11:00", topic: "SDLC Waterfall vs Iterative", isPresent: true },
  { date: "2026-11-03", subjectId: "sub-cs301", from: "11:15", to: "12:15", topic: "CPU Scheduling: FCFS & SJF", isPresent: true },
  { date: "2026-11-03", subjectId: "sub-cs302", from: "14:00", to: "15:00", topic: "Relational Algebra Operations", isPresent: true },

  // 2026-11-04 (Wed)
  { date: "2026-11-04", subjectId: "sub-ma301", from: "09:00", to: "10:00", topic: "Predicate Logic & Quantifiers", isPresent: true },
  { date: "2026-11-04", subjectId: "sub-cs301", from: "10:00", to: "11:00", topic: "Round Robin & Priority Queues", isPresent: true },
  { date: "2026-11-04", subjectId: "sub-cs302", from: "11:15", to: "12:15", topic: "SQL Joins & Subqueries", isPresent: false },
  { date: "2026-11-04", subjectId: "sub-hs301", from: "13:30", to: "14:30", topic: "Agile Scrum Ceremonies", isPresent: true },

  // 2026-11-05 (Thu)
  { date: "2026-11-05", subjectId: "sub-cs303", from: "09:00", to: "10:00", topic: "Framing & Error Detection (CRC)", isPresent: false },
  { date: "2026-11-05", subjectId: "sub-cs303", from: "10:00", to: "11:00", topic: "Sliding Window Protocols Lab", isPresent: false },
  { date: "2026-11-05", subjectId: "sub-cs302", from: "11:15", to: "12:15", topic: "Views, Indexes & Triggers", isPresent: true },
  { date: "2026-11-05", subjectId: "sub-ma301", from: "14:00", to: "15:00", topic: "Mathematical Induction Proofs", isPresent: true },

  // 2026-11-06 (Fri)
  { date: "2026-11-06", subjectId: "sub-cs301", from: "09:00", to: "10:00", topic: "Inter-Process Communication", isPresent: true },
  { date: "2026-11-06", subjectId: "sub-hs301", from: "10:00", to: "11:00", topic: "Requirements Engineering & SRS", isPresent: false },
  { date: "2026-11-06", subjectId: "sub-cs302", from: "11:15", to: "12:15", topic: "Functional Dependencies", isPresent: true },
  { date: "2026-11-06", subjectId: "sub-ma301", from: "13:30", to: "14:30", topic: "Set Operations & Power Sets", isPresent: true },

  // 2026-11-09 (Mon)
  { date: "2026-11-09", subjectId: "sub-cs301", from: "09:00", to: "10:00", topic: "Multithreading & Pthreads", isPresent: true },
  { date: "2026-11-09", subjectId: "sub-cs302", from: "10:00", to: "11:00", topic: "1NF, 2NF, 3NF Normalization", isPresent: true },
  { date: "2026-11-09", subjectId: "sub-cs303", from: "11:15", to: "12:15", topic: "CSMA/CD & Ethernet MAC", isPresent: true },
  { date: "2026-11-09", subjectId: "sub-hs301", from: "13:30", to: "14:30", topic: "Use Case & Sequence Diagrams", isPresent: true },

  // 2026-11-10 (Tue)
  { date: "2026-11-10", subjectId: "sub-ma301", from: "09:00", to: "10:00", topic: "Equivalence Relations & Partitions", isPresent: false },
  { date: "2026-11-10", subjectId: "sub-cs303", from: "10:00", to: "11:00", topic: "IPv4 Subnetting & CIDR", isPresent: true },
  { date: "2026-11-10", subjectId: "sub-cs301", from: "11:15", to: "12:15", topic: "Critical Section & Peterson's Sol.", isPresent: false },
  { date: "2026-11-10", subjectId: "sub-cs302", from: "14:00", to: "15:00", topic: "BCNF & Lossless Decomposition", isPresent: true },

  // 2026-11-11 (Wed)
  { date: "2026-11-11", subjectId: "sub-cs301", from: "09:00", to: "10:00", topic: "Semaphores & Mutex Locks", isPresent: true },
  { date: "2026-11-11", subjectId: "sub-cs302", from: "10:00", to: "11:00", topic: "Transaction ACID Properties", isPresent: false },
  { date: "2026-11-11", subjectId: "sub-ma301", from: "11:15", to: "12:15", topic: "Partial Orders & Hasse Diagrams", isPresent: true },
  { date: "2026-11-11", subjectId: "sub-hs301", from: "13:30", to: "14:30", topic: "Architecture Patterns & MVC", isPresent: true },

  // 2026-11-12 (Thu)
  { date: "2026-11-12", subjectId: "sub-cs303", from: "09:00", to: "10:00", topic: "ARP, ICMP & NAT", isPresent: true },
  { date: "2026-11-12", subjectId: "sub-cs302", from: "10:00", to: "11:00", topic: "Serializability & Conflict Graphs", isPresent: true },
  { date: "2026-11-12", subjectId: "sub-cs301", from: "11:15", to: "12:15", topic: "Producer-Consumer Problem", isPresent: true },
  { date: "2026-11-12", subjectId: "sub-ma301", from: "15:00", to: "16:00", topic: "Combinatorics Tutorial", isPresent: true, isExtraTopic: true },

  // 2026-11-13 (Fri)
  { date: "2026-11-13", subjectId: "sub-hs301", from: "09:00", to: "10:00", topic: "Coupling & Cohesion Metrics", isPresent: false },
  { date: "2026-11-13", subjectId: "sub-cs303", from: "10:00", to: "11:00", topic: "Distance Vector Routing (RIP)", isPresent: false },
  { date: "2026-11-13", subjectId: "sub-cs301", from: "11:15", to: "12:15", topic: "Deadlock Characterization", isPresent: true },
  { date: "2026-11-13", subjectId: "sub-cs302", from: "13:30", to: "14:30", topic: "Two-Phase Locking (2PL)", isPresent: true },

  // 2026-11-16 (Mon)
  { date: "2026-11-16", subjectId: "sub-cs301", from: "09:00", to: "10:00", topic: "Banker's Algorithm", isPresent: true },
  { date: "2026-11-16", subjectId: "sub-cs302", from: "10:00", to: "11:00", topic: "Timestamp Ordering Protocols", isPresent: false },
  { date: "2026-11-16", subjectId: "sub-ma301", from: "11:15", to: "12:15", topic: "Pigeonhole Principle", isPresent: true },
  { date: "2026-11-16", subjectId: "sub-cs303", from: "13:30", to: "14:30", topic: "Link State Routing (OSPF)", isPresent: true },

  // 2026-11-17 (Tue)
  { date: "2026-11-17", subjectId: "sub-cs303", from: "09:00", to: "10:00", topic: "BGP Autonomous Systems", isPresent: true },
  { date: "2026-11-17", subjectId: "sub-hs301", from: "10:00", to: "11:00", topic: "COCOMO Effort Estimation", isPresent: true },
  { date: "2026-11-17", subjectId: "sub-cs301", from: "11:15", to: "12:15", topic: "Contiguous Memory Allocation", isPresent: false },
  { date: "2026-11-17", subjectId: "sub-cs302", from: "14:00", to: "15:00", topic: "ARIES Recovery & WAL", isPresent: true },

  // 2026-11-18 (Wed)
  { date: "2026-11-18", subjectId: "sub-ma301", from: "09:00", to: "10:00", topic: "Recurrence Relations", isPresent: true },
  { date: "2026-11-18", subjectId: "sub-cs301", from: "10:00", to: "11:00", topic: "Paging & TLB Architecture", isPresent: true },
  { date: "2026-11-18", subjectId: "sub-cs301", from: "11:15", to: "12:15", topic: "Multi-level Page Tables", isPresent: true },
  { date: "2026-11-18", subjectId: "sub-hs301", from: "13:30", to: "14:30", topic: "Unit & Integration Testing", isPresent: true },

  // 2026-11-19 (Thu)
  { date: "2026-11-19", subjectId: "sub-cs303", from: "09:00", to: "10:00", topic: "UDP Header & Checksums", isPresent: false },
  { date: "2026-11-19", subjectId: "sub-cs302", from: "10:00", to: "11:00", topic: "B+ Tree Indexing", isPresent: true },
  { date: "2026-11-19", subjectId: "sub-ma301", from: "11:15", to: "12:15", topic: "Generating Functions", isPresent: false },
  { date: "2026-11-19", subjectId: "sub-hs301", from: "14:00", to: "15:00", topic: "Black-box Equivalence Testing", isPresent: false },

  // 2026-11-20 (Fri)
  { date: "2026-11-20", subjectId: "sub-cs301", from: "09:00", to: "10:00", topic: "Segmentation & Protection", isPresent: true },
  { date: "2026-11-20", subjectId: "sub-cs302", from: "10:00", to: "11:00", topic: "Extendible Hashing", isPresent: true },
  { date: "2026-11-20", subjectId: "sub-cs303", from: "11:15", to: "12:15", topic: "TCP 3-Way Handshake", isPresent: true },
  { date: "2026-11-20", subjectId: "sub-ma301", from: "13:30", to: "14:30", topic: "Graph Theory Fundamentals", isPresent: true },

  // 2026-11-23 (Mon)
  { date: "2026-11-23", subjectId: "sub-cs301", from: "09:00", to: "10:00", topic: "Virtual Memory & Demand Paging", isPresent: true },
  { date: "2026-11-23", subjectId: "sub-cs302", from: "10:00", to: "11:00", topic: "Query Cost Optimization", isPresent: true },
  { date: "2026-11-23", subjectId: "sub-hs301", from: "11:15", to: "12:15", topic: "Mutation & Regression Testing", isPresent: true },
  { date: "2026-11-23", subjectId: "sub-cs303", from: "13:30", to: "14:30", topic: "TCP Flow Control & Windowing", isPresent: true },

  // 2026-11-24 (Tue)
  { date: "2026-11-24", subjectId: "sub-ma301", from: "09:00", to: "10:00", topic: "Eulerian & Hamiltonian Paths", isPresent: true },
  { date: "2026-11-24", subjectId: "sub-cs303", from: "10:00", to: "11:00", topic: "TCP Congestion Control (AIMD)", isPresent: false },
  { date: "2026-11-24", subjectId: "sub-cs301", from: "11:15", to: "12:15", topic: "Page Replacement: LRU & Optimal", isPresent: true },
  { date: "2026-11-24", subjectId: "sub-cs302", from: "14:00", to: "15:00", topic: "Join Algorithms: Hash & Merge", isPresent: false },

  // 2026-11-25 (Wed)
  { date: "2026-11-25", subjectId: "sub-cs301", from: "09:00", to: "10:00", topic: "Thrashing & Working Set Model", isPresent: false },
  { date: "2026-11-25", subjectId: "sub-cs302", from: "10:00", to: "11:00", topic: "NoSQL Document & Column Stores", isPresent: true },
  { date: "2026-11-25", subjectId: "sub-ma301", from: "11:15", to: "12:15", topic: "Planar Graphs & Coloring", isPresent: true },
  { date: "2026-11-25", subjectId: "sub-hs301", from: "13:30", to: "14:30", topic: "CI/CD Pipelines & DevOps", isPresent: true },

  // 2026-11-26 (Thu)
  { date: "2026-11-26", subjectId: "sub-cs303", from: "09:00", to: "10:00", topic: "DNS Resolution & Record Types", isPresent: true },
  { date: "2026-11-26", subjectId: "sub-cs302", from: "10:00", to: "11:00", topic: "CAP Theorem & Eventual Cons.", isPresent: true },
  { date: "2026-11-26", subjectId: "sub-cs301", from: "11:15", to: "12:15", topic: "File System Inodes & Ext4", isPresent: true },
  { date: "2026-11-26", subjectId: "sub-hs301", from: "14:00", to: "15:00", topic: "Software Maintenance & Refactor", isPresent: false },

  // 2026-11-27 (Fri)
  { date: "2026-11-27", subjectId: "sub-ma301", from: "09:00", to: "10:00", topic: "Spanning Trees: Kruskal & Prim", isPresent: true },
  { date: "2026-11-27", subjectId: "sub-cs303", from: "10:00", to: "11:00", topic: "HTTP/1.1, HTTP/2 & TLS", isPresent: true },
  { date: "2026-11-27", subjectId: "sub-cs301", from: "11:15", to: "12:15", topic: "Disk Scheduling: SCAN & C-SCAN", isPresent: true },
  { date: "2026-11-27", subjectId: "sub-cs302", from: "13:30", to: "14:30", topic: "Sharding & Replication", isPresent: false },

  // 2026-11-30 (Mon)
  { date: "2026-11-30", subjectId: "sub-cs301", from: "09:00", to: "10:00", topic: "RAID Levels & Fault Tolerance", isPresent: true },
  { date: "2026-11-30", subjectId: "sub-cs302", from: "10:00", to: "11:00", topic: "Distributed Transactions (2PC)", isPresent: true },
  { date: "2026-11-30", subjectId: "sub-hs301", from: "11:15", to: "12:15", topic: "Risk Management & FMEA", isPresent: true },
  { date: "2026-11-30", subjectId: "sub-cs303", from: "13:30", to: "14:30", topic: "Socket Programming in C", isPresent: false },

  // 2026-12-01 (Tue)
  { date: "2026-12-01", subjectId: "sub-ma301", from: "09:00", to: "10:00", topic: "Groups, Rings & Fields Intro", isPresent: false },
  { date: "2026-12-01", subjectId: "sub-cs303", from: "10:00", to: "11:00", topic: "DHCP & Dynamic Addressing", isPresent: true },
  { date: "2026-12-01", subjectId: "sub-cs301", from: "11:15", to: "12:15", topic: "Linux System Calls & strace", isPresent: true },
  { date: "2026-12-01", subjectId: "sub-cs302", from: "14:00", to: "15:00", topic: "MVCC in PostgreSQL", isPresent: true },

  // 2026-12-02 (Wed)
  { date: "2026-12-02", subjectId: "sub-cs301", from: "09:00", to: "10:00", topic: "Containers, Namespaces & cgroups", isPresent: false },
  { date: "2026-12-02", subjectId: "sub-cs302", from: "10:00", to: "11:00", topic: "Query Plan Analysis (EXPLAIN)", isPresent: true },
  { date: "2026-12-02", subjectId: "sub-ma301", from: "11:15", to: "12:15", topic: "Boolean Algebras & Lattices", isPresent: true },
  { date: "2026-12-02", subjectId: "sub-hs301", from: "13:30", to: "14:30", topic: "Software Licensing & Ethics", isPresent: true },

  // 2026-12-03 (Thu)
  { date: "2026-12-03", subjectId: "sub-cs303", from: "09:00", to: "10:00", topic: "Firewalls, VPNs & IPSec", isPresent: true },
  { date: "2026-12-03", subjectId: "sub-cs302", from: "10:00", to: "11:00", topic: "Columnar OLAP Storage", isPresent: false },
  { date: "2026-12-03", subjectId: "sub-hs301", from: "11:15", to: "12:15", topic: "Privacy by Design Workshop", isPresent: false },
  { date: "2026-12-03", subjectId: "sub-ma301", from: "15:00", to: "16:00", topic: "Exam Problem Solving Session", isPresent: true, isExtraTopic: true },

  // 2026-12-04 (Fri)
  { date: "2026-12-04", subjectId: "sub-cs301", from: "09:00", to: "10:00", topic: "Virtualization & Hypervisors", isPresent: true },
  { date: "2026-12-04", subjectId: "sub-cs302", from: "10:00", to: "11:00", topic: "Database Security & RBAC", isPresent: true },
  { date: "2026-12-04", subjectId: "sub-cs303", from: "11:15", to: "12:15", topic: "QUIC & HTTP/3 Transport", isPresent: true },
  { date: "2026-12-04", subjectId: "sub-cs303", from: "13:30", to: "14:30", topic: "Wireshark Packet Capture Lab", isPresent: false },

  // 2026-12-05 (Sat - makeup/extra lectures)
  { date: "2026-12-05", subjectId: "sub-hs301", from: "10:00", to: "11:00", topic: "Agile Retrospective Review", isPresent: true, isExtraTopic: true },
  { date: "2026-12-05", subjectId: "sub-ma301", from: "11:15", to: "12:15", topic: "Finite State Automata Intro", isPresent: true },
];

export function getDemoAttendanceRecords(): AttendanceRecord[] {
  return DEMO_SEED_LECTURES.map((item, idx) => {
    const isExtra = Boolean(item.isExtraTopic);
    return {
      id: `demo-${item.subjectId}-${item.date}-${idx}`,
      subjectId: item.subjectId,
      date: item.date,
      from: item.from,
      to: item.to,
      topic: isExtra ? `${item.topic} (Extra)` : item.topic,
      isExtraTopic: isExtra,
      isPresent: item.isPresent,
    };
  });
}
