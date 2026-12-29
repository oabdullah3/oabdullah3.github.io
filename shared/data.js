// One place for every fact. All three tries read from here.
window.OMER = {
  name: 'Omer Abdullah',
  intro: 'I build a bit of everything: AI agents, cloud services, web apps, games, and whatever else looks interesting that week.',
  where: 'Born in Karachi, in Hong Kong since 2023',

  links: {
    github: 'https://github.com/oabdullah3',
    linkedin: 'https://www.linkedin.com/in/mohammad-omer-bin-abdullah',
    email: 'mailto:omerabdullah2984@gmail.com',
    cv: 'cv/Omer_Abdullah_CV.pdf'
  },

  education: [
    {
      id: 'cityu', name: 'City University of Hong Kong', logo: 'cityu',
      role: 'BSc Computer Science', win: '100% International Student Scholarship', dates: 'Sep 2023 – May 2027',
      scores: [['3.68', 'CGPA, out of 4.3'], ['TOP 10%', 'of the cohort, Tiger Award'], ['2X', 'Dean’s List, 23/24A and 25/26B']],
      feature: ['Final year project', 'Intelligent Edge-Computing Systems for Cyber-Physical Threat Detection', 'A firewall can’t stop someone who walks up to the hardware and plugs in a rogue USB. Two of us are designing a system that notices, using computer vision and AI that runs right there on the device.'],
      see: [['paksoc', 'the Pakistan Society, where I was External Vice President']]
    },
    {
      id: 'cedar', name: 'Cedar College, Karachi', logo: 'cedar',
      role: 'Cambridge GCE A Levels', win: '4 A*s on 80% tuition scholarship', dates: 'Aug 2021 – May 2023',
      scores: [['A*', 'Physics', 'atom'], ['A*', 'Chemistry', 'flask'], ['A*', 'Mathematics', 'pi'], ['A*', 'Computer Science', 'screen']],
      see: [['crew', 'the robotics wing'], ['scinnova', 'the STEM olympiad, 900+ participants']]
    },
    {
      id: 'beaconhouse', name: 'Beaconhouse School System, Karachi', logo: 'bss',
      role: 'Cambridge GCE O Levels', win: '8 A*s and 1 A', dates: 'Aug 2008 – Jun 2021',
      scores: [['A*', 'Physics', 'atom'], ['A*', 'Chemistry', 'flask'], ['A*', 'Mathematics', 'pi'], ['A*', 'Additional Mathematics', 'curve'], ['A*', 'Computer Science', 'screen'], ['A*', 'English', 'letters'], ['A*', 'Islamiyat', 'mosque'], ['A*', 'Pakistan Studies', 'flag'], ['A', 'Urdu', 'urdu']]
    }
  ],

  extracurriculars: [
    {
      id: 'paksoc', name: 'Pakistan Society', logo: 'paksoc',
      role: 'External Vice President', dates: 'Jan 2025 – Jan 2026', at: 'CityU',
      line: 'New students, seniors and alumni had little connection with one another, so two friends and I formed a cabinet to build a closer community.',
      url: 'https://www.instagram.com/paksoc.cityu/',
      made: [
        ['grad', 'Alumni networking', 'events connecting current students with graduates'],
        ['dhol', 'Culture showcase', 'Pakistani food, dance and art, shared with every nationality'],
        ['compass', 'Freshmen mentorship', 'helping new arrivals settle into Hong Kong'],
        ['duo', 'One community', 'bringing local and non-local Pakistani students together']
      ]
    },
    {
      id: 'ice', name: 'Intercultural Education Hong Kong', logo: 'ice',
      role: 'Volunteer Cultural Representative', dates: 'Nov 2023 – Apr 2025',
      line: 'I visited secondary schools across Hong Kong to share my culture and hear about theirs.',
      url: 'https://www.icehongkong.com/',
      made: [
        ['talk', 'Cultural sharing', 'open conversations with students'],
        ['slides', 'Presentations', 'festivals, rites of passage and natural disasters'],
        ['booth', 'Cultural booths', 'hands-on, for students to try things'],
        ['crowd', 'Any size of crowd', 'from small groups to full auditoriums']
      ]
    },
    {
      id: 'crew', name: 'CREW', title: 'Cedar’s Robotics and Engineering Wing', logo: 'crew',
      role: 'Where I first got into tech', dates: 'Aug 2021 – May 2023', at: 'Cedar College',
      url: 'https://www.instagram.com/crew.cedar/',
      made: [
        ['bot', 'Line-following robots', 'the first workshop I taught'],
        ['solar', 'Solar charging station', 'built for students on campus'],
        ['tap', 'Automatic water taps', 'built to save water on campus'],
        ['pad', 'Game and web dev', 'two workshops I ran in my second year']
      ]
    },
    {
      id: 'scinnova', name: 'Scinnova', logo: 'scinnova',
      role: 'Lead organiser of a <b class="white">3-day STEM olympiad</b> with <b class="white">900+ participants</b>', dates: 'Sep 2022 – Jan 2023', at: 'Cedar College',
      line: 'School science back home is mostly textbooks, so we let students build it instead.',
      url: 'https://www.instagram.com/scinnova_/',
      made: [
        ['rover', 'Arduino robots', 'driven by phone apps the students made too'],
        ['treb', 'Trebuchets', 'the physics round, built by hand'],
        ['cal', 'The event itself', 'sponsors, venue, itinerary and catering'],
        ['horn', 'Getting the word out', 'design, marketing and the sponsorship proposal']
      ]
    }
  ],

  work: [
    {
      id: 'uhey', name: 'uHey Limited (Wayme)', logo: 'uhey',
      role: 'R&D Software Engineer', dates: 'Sep 2026 – now',
      line: 'Software for people who run and hike the trails of Hong Kong.',
      url: 'https://wayme.io/',
      stack: ['WordPress', 'PHP', 'Python', 'Node.js', 'AWS', 'MongoDB'],
      made: [
        ['web', 'New website', 'took the wayme.io home page from Figma to live in <b>two weeks</b>'],
        ['camera', 'Race photos', 'building a service that finds <b>which runner</b> is in a photo from their GPS track'],
        ['trail', 'AI route guide', 'explains how a hike will feel, in English and Cantonese, built and deployed in <b>2 days</b>'],
        ['shield', 'Security', 'raised the site’s external security rating from <b>C to A</b>']
      ]
    },
    {
      id: 'mindlayer', name: 'Mindlayer Limited', logo: 'mindlayer',
      role: 'AI Engineering Intern', dates: 'Sep 2025 – Aug 2026',
      line: 'A year of getting language models to do real jobs.',
      stack: ['Python', 'LangGraph', 'Swift', 'Node.js', 'Docker'],
      made: [
        ['chat', 'Agentic RAG', 'a chatbot that looks up its answers: from <span class="nb">60–70%</span> right to <b>over 90%</b>, on about 500 test cases'],
        ['mail', 'Email triage', 'sorts a public-sector client’s inbox, with <b>94% accuracy</b> on 262 real emails'],
        ['mic', 'Voice ordering', 'for an airline client: a passenger speaks, an iPad mini writes the order in <b class="nb">2–3 seconds</b>, with no internet'],
        ['agent', 'Agent tooling', 'lets AI agents work in Jira, Confluence and GitLab, with a <b>human approving</b> every change']
      ]
    },
    {
      id: 'dresio', name: 'Dresio Limited', logo: 'dresio',
      role: 'Full-Stack / Cloud Developer Intern', dates: 'Jul – Aug 2025',
      line: 'A summer of giving a product a new face and wiring its website to the cloud.',
      stack: ['Bootstrap', 'HTML5', 'JavaScript', 'Wix', 'AWS'],
      made: [
        ['brush', 'New look', 'overhauled the front end of the <b>main product</b>'],
        ['pages', 'Website pages', 'built new pages for the company’s website in Wix'],
        ['store', 'Cloud storage', 'connected those pages to AWS Lambda and S3, so reports can be <b>saved and reopened</b>'],
        ['globe', 'Global team', 'worked with interns from <b>universities all over the world</b>']
      ]
    },
    {
      id: 'xmetaverse', name: 'xMetaverse Technology Limited', logo: 'xmetaverse',
      role: 'Web3 Game Developer Intern', dates: 'Jul – Aug 2024',
      line: 'My first internship: make a space game where the loot is real.',
      stack: ['Unity', 'C#', 'JavaScript', 'Solana'],
      made: [
        ['rocket', 'Space shooter', 'a 2D game in Unity: an <b>asteroid maze</b>, enemies, and only so many lives'],
        ['bag', 'Loot', 'beat an enemy, win a random reward, keep it in your backpack'],
        ['wallet', 'Wallet login', 'players sign in with their <b>own crypto wallet</b>'],
        ['coin', 'Real payout', 'rewards turn into <b>Solana tokens</b>, sent to that wallet']
      ]
    },
    {
      id: 'creativemedia', name: 'School of Creative Media', logo: 'scm', logoAlt: 'The Creative Media Centre building in pixels',
      role: 'AR game developer on <b class="white">Dream of the Red Chamber</b>', dates: 'Dec 2023 – Jun 2024', at: 'CityU',
      line: 'A classic Chinese novel, turned into an augmented reality game. I built the controls.',
      stack: ['Unity', 'C#', 'Vuforia'],
      made: [
        ['ar', 'Augmented reality', '3D characters from the novel, standing in the real world'],
        ['pull', 'Pull', 'drag the characters down'],
        ['tilt', 'Tilt', 'turn the screen to the right angle to save them'],
        ['flame', 'Shake', 'put out the flames around them']
      ]
    }
  ],

  projects: [
    {
      id: 'omijobs', name: 'OmiJobs', logo: 'omijobs', logoAlt: 'Five job sites pouring into one list, in pixels', year: '2026',
      role: 'five job sites, one clean list',
      line: 'Stop checking the same job sites every day. OmiJobs sweeps them on a schedule, removes the repeats and puts every job in one dashboard on your own computer.',
      stack: ['TypeScript', 'Node.js', 'SQLite', 'Vitest', 'npm'],
      made: [
        ['funnel', '5 job sites', 'LinkedIn, JobsDB, CTgoodjobs, GradConnection and eFinancialCareers in <b>one sweep</b>'],
        ['case', '6,000+ jobs', 'in my own list so far, <b>each one only once</b>'],
        ['agent', 'AI reader', 'can pull the skills, seniority and salary out of <b>every description</b>, ready to filter'],
        ['box', 'Yours to use', 'published on npm: <b>npm install -g omijobs</b>']
      ],
      url: 'https://github.com/oabdullah3/omijobs'
    },
    {
      id: 'ai-edit', name: 'AI Edit Localization', logo: 'aiedit', logoAlt: 'A photo with the part AI changed marked in red, in pixels', year: '2026',
      role: 'finds what AI changed in a photo',
      line: 'In every competition photo, AI had redrawn one part. Could you tell which part? Our model marks it, pixel by pixel.',
      stack: ['Python', 'PyTorch', 'Jupyter', 'Kaggle'],
      made: [
        ['duo', 'Two models', 'they make different mistakes, so the answer is <b>the average of both</b>'],
        ['target', '0.993 out of 1', 'our public score for marking the <b>right pixels</b> in the competition’s test photos'],
        ['traces', 'The clue', 'real pixels keep faint traces of the original JPEG. <b>AI pixels don’t</b>'],
        ['flask', '20 experiments', 'in a team of 4, I designed and ran the ones <b>behind the final model</b>']
      ],
      url: 'https://github.com/oabdullah3/ai-edit-localization'
    },
    {
      id: 'point-pose', name: 'PointPose', logo: 'pointpose', logoAlt: 'A tracked hand with its joints marked, in pixels', year: '2026',
      role: 'explore a photo with your bare hand',
      line: 'No mouse, no headset, nothing to install. Point at your webcam and the photo reacts to your finger.',
      stack: ['JavaScript', 'p5.js', 'ml5.js', 'HTML5'],
      made: [
        ['lens', 'Magnify', 'spread your thumb and finger to zoom in, <b>up to 4×</b>'],
        ['eye', 'Reveal', 'the photo starts blurred and turns sharp <b>where you point</b>'],
        ['pose', 'Body pose', 'point at a person and their <b>skeleton appears</b>'],
        ['bolt', '60 FPS', 'hand tracking <b>2.7× faster</b> than the best TensorFlow.js setup I tested']
      ],
      url: 'https://github.com/oabdullah3/point-pose'
    },
    {
      id: 'timetable', name: 'Timetable Planner', logo: 'timetable', logoAlt: 'A weekly timetable with no clashes, in pixels', year: '2025',
      role: 'every timetable that works, best one first',
      line: 'Picking courses is a puzzle of lectures, tutorials and labs that keep overlapping. This solves it and shows you every answer.',
      stack: ['Flutter', 'Dart'],
      made: [
        ['fit', 'No clashes', 'finds <b>every combination</b> that fits, not just the first one'],
        ['star', 'Your rules', 'rate courses, lock the ones you need, pick your days and hours'],
        ['rank', 'Best first', 'ranks every timetable by <b>how well it matches</b> what you asked for'],
        ['file', 'Excel in, PDF out', 'import your courses, export the timetable you like']
      ],
      url: 'https://github.com/oabdullah3/timetable-planner'
    },
    {
      id: 'omi-posh', name: 'Omi Posh', logo: 'omiposh', logoAlt: 'Six terminal prompts in six colour themes, in pixels', year: '2026',
      role: 'the terminal themes this website is made from',
      line: 'I look at a terminal all day, so I made mine worth looking at. This site starts in the one called Sunset.',
      stack: ['Oh My Posh', 'Python', 'JSON', 'Bash', 'PowerShell'],
      made: [
        ['palette', '6 themes', 'Sunset, Vampire, Magma, Matrix, Ocean and Synth. Try them with <b>change theme</b>'],
        ['gear', 'One master file', 'a Python script builds <b>every theme</b> from it'],
        ['prompt', '3 shells', 'works in Bash, PowerShell and Command Prompt'],
        ['brush', 'Make your own', 'add your colours, run the script, and you have <b>a new theme</b>']
      ],
      url: 'https://github.com/oabdullah3/omi-posh'
    },
    {
      id: 'shooter', name: 'Spacecrew', title: 'Spacecrew, a 2D shooter', logo: 'spacecrew', logoAlt: 'The player’s spaceship, in pixels', year: '2022',
      role: 'a space game I made in Unity',
      line: 'Fly through an asteroid maze, shoot everything that shoots at you, and reach the alien station. You can play it on this site.',
      stack: ['Unity', 'C#'],
      made: [
        ['rocket', '3 levels', 'the one you can play here is <b>level 2</b>'],
        ['target', 'Enemies', 'some shoot straight, some shoot diagonally, and some <b>come after you</b>'],
        ['medal', 'My awards', 'beat an enemy here and it drops <b>one of my real awards</b>'],
        ['pad', 'Just play', 'keyboard and mouse, or two thumbs on a phone. <b>Nothing to install</b>']
      ],
      play: true, url: 'https://github.com/oabdullah3/unity-2d-shooter'
    }
  ],

  // Oldest first: the game places them in this order from the start of the maze.
  awards: [
    { id: 'game-course', kind: 'cert', art: 'pad', title: 'Game Design: 2D Shooter', from: 'Michigan State', date: 'Oct 2022', line: 'The course behind the game on this site.',
      url: 'https://coursera.org/share/d313b7ce55c11ae8dbaf1e22c3534060' },
    { id: 'tuition', kind: 'award', art: 'grad', title: 'Full Tuition Scholarship', from: 'CityU', date: '2023', line: 'The reason I got to move to Hong Kong.' },
    { id: 'react', kind: 'cert', art: 'atom', title: 'Full-Stack React', from: 'LinkedIn', date: 'Jan 2025', line: 'A React site, built and put online.',
      url: 'https://www.linkedin.com/learning/certificates/5e17bd86692d06c35d31352fc7a69ad22bae1d0ab3837346ffd11ecdaea87b2d?trk=share_certificate', notInGame: true },
    { id: 'fullstack', kind: 'cert', art: 'screen', title: 'Full-Stack JavaScript', from: 'LinkedIn', date: 'Jan 2025', line: 'A web app with MongoDB, Node and React.',
      url: 'https://www.linkedin.com/learning/certificates/aa0f483a36e07c527d1a754c2a45a35367bad54458b691eecd74ce68fa270d93?trk=share_certificate', notInGame: true },
    { id: 'grc', kind: 'cert', art: 'shield', title: 'GRC for Cloud-Native', from: 'LinkedIn', date: 'Mar 2025', line: 'Governance, risk and compliance in the cloud.',
      url: 'https://www.linkedin.com/learning/certificates/dd4c77f28ad89ff1db43182111e5cd37e96866f687629226cbb260dbe5d48ca3?trk=share_certificate' },
    { id: 'campus', kind: 'award', art: 'globe', title: 'Campus Internationalisation Award', from: 'CityU', date: 'Apr 2025', line: 'For bringing cultures together on campus.' },
    { id: 'docker', kind: 'cert', art: 'whale', title: 'Docker Foundations', from: 'Docker', date: 'Jun 2025', line: 'Packing software so it runs anywhere.',
      url: 'https://www.linkedin.com/learning/certificates/7c13f0b372396dda3161f52310fc342b7448d26285a4a5f8ebdc26387355b65c?trk=share_certificate' },
    { id: 'chan', kind: 'award', art: 'hall', title: 'Chan Wing Fui Scholarship', from: 'CityU', date: 'Jul 2025', line: 'For leadership and service to my hall.' },
    { id: 'ccp', kind: 'cert', art: 'store', title: 'AWS Certified Cloud Practitioner', from: 'AWS', date: 'Jul 2026', line: 'How AWS works: services, security and cost.',
      url: 'https://www.credly.com/badges/a1ae29ca-47eb-4f13-b193-7bb3dc5c8e76/public_url' },
    { id: 'vtech', kind: 'award', art: 'chip', title: 'VTech Group Scholarship', from: 'VTech', date: 'Aug 2026', line: 'For top grades and engineering potential.' },
    { id: 'aip', kind: 'cert', art: 'agent', title: 'AWS Certified AI Practitioner', from: 'AWS', date: 'Sep 2026', line: 'AI and generative AI on AWS.',
      url: 'https://www.credly.com/badges/9601be7f-7d9a-4754-9282-5b1dde877f43/public_url' },
    { id: 'dean', kind: 'award', art: 'medal', title: 'Dean’s List, twice', from: 'CityU', date: '23/24A, 25/26B', line: 'For two separate semesters.' },
    { id: 'tiger', kind: 'award', art: 'tiger', title: 'Tiger Award', from: 'CityU', date: '', line: 'For the top 10% of the cohort.' }
  ],

  about: {
    title: 'Hi, I’m Omer', line: 'What I’m up to when I’m not building things:',
    made: [
      ['football', 'Football', '<b>The love of my life.</b> From supporting Real Madrid to playing games in Hong Kong with people from Brazil to Kazakhstan.'],
      ['book', 'Books', 'Enjoying the wisdom of Mitch Albom’s characters, the thrill of Dan Brown’s Professor Langdon adventures and the fantasy of Tolkien’s universe, all with a <b>steaming cup of chai</b>.'],
      ['film', 'Films', 'Adore them across the board. Have a soft spot for animated pieces like Up and Inside Out. Excited by <b>Spider-Verse superheroes, Godfather mafia, Dune kingdoms</b> and everything in between.'],
      ['peaks', 'Mountains', 'They bring an <b>unmatched sense of peace</b>, whether it be the likes of Himalayan peaks and the Deosai plains in Pakistan or the many green hills of Hong Kong.']
    ]
  },

  // The six palettes from github.com/oabdullah3/omi-posh/master.json, plus text tints for each.
  themes: {
    sunset:  { a: '#E95420', af: '#FFFFFF', b: '#77216F', bf: '#FFFFFF', c: '#300A24', bg: '#0C0309', text: '#F5B096', dim: '#B06FAB', pop: '#D254C2' },
    vampire: { a: '#5a189a', af: '#FFFFFF', b: '#c77dff', bf: '#000000', c: '#38040e', bg: '#0A0410', text: '#e6d3fb', dim: '#a283c4', pop: '#c77dff' },
    magma:   { a: '#e85d04', af: '#03071e', b: '#ffba08', bf: '#03071e', c: '#370617', bg: '#0B0306', text: '#ffd9a0', dim: '#c07a4a', pop: '#ffba08' },
    matrix:  { a: '#00FF66', af: '#000000', b: '#008F11', bf: '#FFFFFF', c: '#0A2111', bg: '#020703', text: '#a9f5c4', dim: '#4fa56a', pop: '#00FF66' },
    ocean:   { a: '#0077FF', af: '#FFFFFF', b: '#00BFFF', bf: '#000000', c: '#001C3D', bg: '#01070F', text: '#bfe3ff', dim: '#5f93c0', pop: '#00BFFF' },
    synth:   { a: '#ff5c8a', af: '#000000', b: '#ff99ac', bf: '#000000', c: '#6b0526', bg: '#0F0308', text: '#ffd3dc', dim: '#c9738a', pop: '#ff99ac' }
  }
};
