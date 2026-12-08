/*
  Project list. To add a project, copy one { ... } block, paste it at the top and change the text.
  The filters, counts and year groups update themselves.

  year      "2026" or "2024 to 2026" (the last year decides the group)
  title     what was delivered
  sector    kind of client, for example Banking, Government, Healthcare
  type      Implementation, Migration, Managed service, Maintenance ...
  solution  one or more, used by the filter
  about     one or two sentences
  work      what you did, short lines
  tech      products used ("" to hide)
  steps     optional, turns the project into a case study: [title, text] for each step
  result    optional, the outcome of a case study
  job       optional, the job it belongs to: e-mvt, e-psi, e-kis, e-ne, e-air or e-bkn

  Indonesian text for new projects goes in lang.js.
*/
window.PROJECTS = [
  {
    year: '2024 to 2026',
    job: 'e-psi',
    title: 'Managed security for a bank DMZ',
    sector: 'Banking',
    type: 'Managed service',
    solution: ['Firewall', 'WAF', 'IPS', 'DDoS protection', 'Load balancing', 'CDN', 'VPN'],
    about: 'I worked in the network security team of a national bank, running its internet-facing zone around the clock. Beyond daily operations, I made access cleaner, stricter and easier to control.',
    steps: [
      ['Daily operations', 'Monitoring and incident response around the clock, with IPS signature tuning and root cause analysis. The scope covered firewall, WAF, IPS, DDoS protection, load balancing, CDN and VPN.'],
      ['Rule standard', 'I cleaned up the firewall rules and set one standard for writing them, so every rule is easy to read and review.'],
      ['Request process', 'I defined how an access request is received and turned into a rule, so every request follows the same path.'],
      ['Isolated access', 'I isolated internal access according to how an application is published, through the CDN or not.'],
      ['Stricter VPN', 'I tidied up VPN access so that people reach only what their work needs.'],
      ['Internet-facing apps', 'I set a security standard for every application that faces the internet.']
    ],
    result: 'Cleaner rules, VPN access without excess rights, and one standard for access requests and internet-facing applications.',
    work: [],
    tech: ''
  },
  {
    year: '2026',
    job: 'e-mvt',
    title: 'WAF replacement, from F5 to Imperva',
    sector: 'Banking',
    type: 'Migration',
    solution: ['WAF'],
    about: 'A state financial institution moved its web application protection to a new platform. The main challenge was that the two platforms work differently.',
    steps: [
      ['Proof of concept', 'Imperva was recommended as a leading WAF, then tested in a proof of concept. It gave this client the stricter and more precise protection it was looking for.'],
      ['The hard part', 'F5 combined the WAF with load balancing and custom iRules. Imperva does not balance traffic and has no equivalent for iRules, so that logic could not simply be copied.'],
      ['Policy migration', 'The existing WAF policies were migrated. On-premises applications are protected by a gateway, and the others by the cloud service.'],
      ['Final switch', 'The switches that serve the WAF were replaced, and the old platform was removed from service.']
    ],
    result: 'The migration went smoothly. The existing policies run on the new platform, and attacks are detected accurately.',
    work: [],
    tech: 'Imperva WAF Gateway and Cloud WAF'
  },
  {
    year: '2026',
    job: 'e-mvt',
    title: 'Advanced WAF implementation',
    sector: 'Government',
    type: 'Implementation',
    solution: ['WAF'],
    about: 'Protection for the web applications of a government institution. Internal and public applications run on separate instances, and every domain has its own WAF profile.',
    work: ['Set up WAF, bot, DoS and IP reputation protection', 'Move each profile from learning to blocking in stages', 'Test synchronization and failover'],
    tech: 'F5 Advanced WAF on rSeries'
  },
  {
    year: '2026',
    job: 'e-mvt',
    title: 'Firewall replacement in two data centers',
    sector: 'Securities',
    type: 'Migration',
    solution: ['Firewall'],
    about: 'Trial firewalls that were running in production were replaced with the permanent units at both sites of a securities company.',
    work: ['Write the work procedure', 'Stage the new units with restored configuration and new firmware', 'Move the cabling, then upgrade the operating system'],
    tech: 'FortiGate'
  },
  {
    year: '2026',
    job: 'e-mvt',
    title: 'Perimeter firewalls for a hospital group',
    sector: 'Healthcare',
    type: 'Implementation',
    solution: ['Firewall', 'VPN'],
    about: 'A controlled internet edge for the branches and offices of a hospital group. In the data center, the firewall changed from transparent mode to a full perimeter role.',
    work: ['Prepare the action plan and design', 'Configure NAT and IPsec across two internet providers', 'Free a 10G port for the link between two buildings'],
    tech: 'FortiGate, MikroTik'
  },
  {
    year: '2026',
    job: 'e-mvt',
    title: 'Separate data center and campus firewalls',
    sector: 'Education',
    type: 'In progress',
    solution: ['Firewall'],
    about: 'A university is splitting one firewall role into two: new equipment for the data center, and the current firewall for the campus.',
    work: ['Prepare a temporary firewall with new software, licenses and migrated configuration', 'Configure it to match the final design'],
    tech: 'Palo Alto Networks'
  },
  {
    year: '2023',
    job: 'e-ne',
    title: 'Firewall, switching and wireless installation',
    sector: 'Government',
    type: 'Implementation',
    solution: ['Firewall', 'Switching', 'Wireless'],
    about: 'One firewall serves as the gateway for a small data center and the office network of a ministry.',
    work: ['Install the gateway firewall', 'Install switches, access points and the wireless controller'],
    tech: 'FortiGate, Ruijie'
  },
  {
    year: '2023',
    job: 'e-ne',
    title: 'Hospital network implementation',
    sector: 'Healthcare',
    type: 'Implementation',
    solution: ['Switching', 'Wireless'],
    about: 'Wired and wireless network for a public hospital, with access points managed from one place.',
    work: ['Implement routers, switches and access points', 'Set up the wireless controller'],
    tech: 'Ruijie, MikroTik, Cisco'
  },
  {
    year: '2023',
    job: 'e-ne',
    title: 'Wireless implementation and management',
    sector: 'State-owned',
    type: 'Implementation',
    solution: ['Wireless'],
    about: 'Wireless network for a state-owned industrial group.',
    work: ['Implement the access points', 'Manage them centrally through the controller'],
    tech: 'Ruijie'
  },
  {
    year: '2022',
    job: 'e-air',
    title: 'Radio testing and navigation calibration',
    sector: 'Aviation',
    type: 'Internship',
    solution: ['Air navigation'],
    about: 'Hands-on work with the engineering team on flight communication and navigation equipment.',
    work: ['Test communication radios', 'Help calibrate navigation equipment'],
    tech: ''
  },
  {
    year: '2022',
    job: 'e-air',
    title: 'Annual radar maintenance',
    sector: 'Aviation',
    type: 'Internship',
    solution: ['Air navigation'],
    about: 'Yearly maintenance of an air traffic radar, done together with the engineering team.',
    work: ['Help replace the radar oil'],
    tech: ''
  },
  {
    year: '2019',
    job: 'e-bkn',
    title: 'Head office network overhaul',
    sector: 'Government',
    type: 'Internship',
    solution: ['Switching', 'Wireless'],
    about: 'A tidier office network that is easier to manage.',
    work: ['Rearrange cabling and access points', 'Reconfigure switches and routers', 'Standardize the IP addresses of employees'],
    tech: 'MikroTik, Cisco, TP-Link'
  }
];
