export interface SkillGroup {
  categoryKey: string;
  skills: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    categoryKey: "programming",
    skills: [
      "Python",
      "C/C++",
      "Cython",
      "PyQt",
      "MATLAB",
      "Verilog/VHDL",
      "LaTeX",
    ],
  },
  {
    categoryKey: "embeddedRobotics",
    skills: [
      "STM32",
      "ESP32",
      "Arduino",
      "ROS2",
      "OpenCV",
      "FreeRTOS",
      "IoT",
      "BLE",
      "CAN",
      "EtherCAT",
      "I2C",
      "MQTT",
    ],
  },
  {
    categoryKey: "electronicsPcb",
    skills: [
      "PCB Design",
      "KiCad",
      "Altium",
      "Proteus",
      "LTSpice",
      "Soldering",
    ],
  },
  {
    categoryKey: "mechanicalDesign",
    skills: [
      "SolidWorks",
      "Fusion 360",
      "AutoCAD",
      "DFMA",
      "GD&T",
      "CNC Lathe",
      "3D Printing",
      "Laser Cutting",
    ],
  },
  {
    categoryKey: "tools",
    skills: [
      "Git",
      "GitHub",
      "GitHub Actions",
      "Linux",
      "Industrial Instrumentation",
      "PLC (Tia Portal)",
      "Ladder",
      "FBD",
      "P&ID",
      "FluidSIM",
    ],
  },
];

// Skills with a localized name under CV.skillLabels; the rest are proper nouns.
export const translatedSkillKeys: Record<string, string | undefined> = {
  "PCB Design": "pcbDesign",
  Soldering: "soldering",
  "3D Printing": "printing3d",
  "CNC Lathe": "cncLathe",
  "Laser Cutting": "laserCutting",
  "Industrial Instrumentation": "industrialInstrumentation",
};

// Flat list shared by the CV PDF and the JSON-LD knowsAbout in PersonSchema
export const allSkills = skillGroups.flatMap(({ skills }) => skills);
