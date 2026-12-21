export const projectGroups = [
  "robotics",
  "electronics",
  "mechanics",
  "software",
] as const;

export type ProjectGroup = (typeof projectGroups)[number];

export interface ProjectLink {
  labelKey: "code" | "post";
  href: string;
}

// Locale-agnostic project data. Text lives in messages under Projects.<id>.
export interface Project {
  id: string;
  groups: ProjectGroup[];
  tags: string[];
  image?: string;
}

export interface MainProject extends Project {
  slug: string;
  team: boolean;
  links: ProjectLink[];
}

export const mainProjects: MainProject[] = [
  {
    id: "talos",
    slug: "talos",
    team: true,
    groups: ["robotics", "software", "electronics"],
    tags: ["ROS2", "Python", "Raspberry Pi 5", "Mecanum drive"],
    links: [
      { labelKey: "code", href: "https://github.com/Annnnya/talos_hack" },
      {
        labelKey: "post",
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7521900692014288898/",
      },
    ],
  },
  {
    id: "chipTestBoard",
    slug: "chip-test-board",
    team: false,
    groups: ["electronics"],
    tags: ["PCB", "ESD", "Photonics"],
    links: [],
  },
  {
    id: "sortingCell",
    slug: "sorting-cell",
    team: true,
    groups: ["robotics", "software"],
    tags: ["Python", "OpenVINO", "Anomalib", "SO-101"],
    links: [
      {
        labelKey: "code",
        href: "https://github.com/leonardoAB1/erh-hackathon-shalemaro",
      },
    ],
  },
  {
    id: "microQuadruped",
    slug: "micro-quadruped",
    team: true,
    groups: ["robotics", "mechanics", "software"],
    tags: ["ESP32", "C", "MATLAB", "SolidWorks", "3D Printing"],
    image: "/images/projects/micro-quadruped.jpg",
    links: [
      {
        labelKey: "code",
        href: "https://github.com/leonardoAB1/Micro-Quadruped-Robot",
      },
    ],
  },
  {
    id: "hotPlate",
    slug: "smd-hot-plate",
    team: false,
    groups: ["electronics"],
    tags: ["Arduino", "MATLAB", "Control"],
    image: "/images/projects/hot-plate.jpg",
    links: [],
  },
];

export const studentProjects: Project[] = [
  {
    id: "differentialDriveRobot",
    image: "/images/projects/differential-robot.jpg",
    groups: ["robotics", "electronics"],
    tags: ["KiCad", "Python", "SolidWorks", "DFMA"],
  },
  {
    id: "batteryTrolley",
    image: "/images/projects/battery-trolley.jpg",
    groups: ["mechanics"],
    tags: ["SolidWorks", "Stress Analysis", "Welding"],
  },
  {
    id: "propellerArm",
    image: "/images/projects/propeller-arm.jpg",
    groups: ["robotics", "mechanics"],
    tags: ["SolidWorks", "Arduino", "MATLAB", "IMU"],
  },
  {
    id: "smokeDetectorCamera",
    image: "/images/projects/smoke-detector-camera.jpg",
    groups: ["electronics", "software"],
    tags: ["ESP32", "C", "ESP-IDF", "SolidWorks"],
  },
  {
    id: "canCrusher",
    image: "/images/projects/can-crusher.jpg",
    groups: ["mechanics"],
    tags: ["SolidWorks", "Fluidsim", "Electropneumatics"],
  },
  {
    id: "temperatureAlarm",
    image: "/images/projects/temperature-alarm.jpg",
    groups: ["electronics"],
    tags: ["Proteus", "PCB", "CNC", "Analog"],
  },
  {
    id: "covidApp",
    image: "/images/projects/covid-app.jpg",
    groups: ["software"],
    tags: ["Python", "Tkinter", "pandas", "matplotlib"],
  },
];
