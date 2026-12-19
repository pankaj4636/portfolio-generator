import type { ResumeData } from './types';

/** Example data for the landing page previews and theme picker. Fictional person. */
export const SAMPLE_RESUME: ResumeData = {
  name: 'Aarav Mehta',
  tagline: 'Robotics software engineer',
  contactInfo: 'aarav.mehta@example.com | Bengaluru, India',
  email: 'aarav.mehta@example.com',
  phone: '',
  location: 'Bengaluru, India',
  bio: 'I write the software that lets small robots find their way around warehouses. Most of my work sits between perception and planning: turning noisy sensor data into maps a planner can trust, then making it run on hardware that costs less than a laptop.',
  links: [
    { label: 'GitHub', url: 'https://github.com/example' },
    { label: 'LinkedIn', url: 'https://linkedin.com/in/example' }
  ],
  skills: ['C++17', 'Python', 'ROS 2', 'Nav2', 'SLAM', 'PyTorch', 'OpenCV', 'Docker', 'Gazebo', 'Embedded Linux'],
  experience: [
    {
      company: 'Kinetic Labs',
      role: 'Robotics Software Intern',
      startDate: 'May 2026',
      endDate: 'Present',
      description:
        'Cut localisation drift by 38% on the AMR fleet by fusing wheel odometry with a lightweight visual SLAM front end\nBuilt a replay tool that turns field logs into Gazebo test cases'
    },
    {
      company: 'IIIT Robotics Club',
      role: 'Perception Lead',
      startDate: 'Aug 2024',
      endDate: 'Apr 2026',
      description: 'Led a team of six building an autonomous rover for the national rover challenge; placed 3rd of 41 teams'
    }
  ],
  education: [{ institution: 'IIIT Sri City', degree: 'B.Tech, Computer Science', year: '2027' }],
  projects: [
    {
      name: 'NavSense',
      description: 'Open-vocabulary object-goal navigation for ROS 2. Say "find the red chair" and the robot explores until it does.',
      url: 'https://github.com/example/navsense'
    },
    {
      name: 'Pocket SLAM',
      description: 'Monocular SLAM that runs at 20 fps on a Raspberry Pi 5, written in C++ with NEON intrinsics.',
      url: 'https://github.com/example/pocket-slam'
    },
    {
      name: 'Gridlock',
      description: 'A traffic simulator for testing multi-robot path planners on warehouse floor plans.',
      url: ''
    }
  ],
  certifications: ['AWS Certified Cloud Practitioner'],
  achievements: ['700+ problems solved across Codeforces, CodeChef and LeetCode', 'Smart India Hackathon 2025 finalist']
};
