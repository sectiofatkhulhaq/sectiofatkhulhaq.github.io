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
*/
window.PROJECTS = [
  {
    year: '2026',
    title: 'Advanced WAF implementation',
    sector: 'Government',
    type: 'Implementation',
    solution: ['WAF'],
    about: 'Protection for the public web applications of a government institution.',
    work: ['Assessment and planning', 'Configuration, migration and user testing', 'Documentation and handover'],
    tech: 'F5 Advanced WAF on rSeries'
  },
  {
    year: '2026',
    title: 'Perimeter firewalls for all branches and offices',
    sector: 'Healthcare',
    type: 'Implementation',
    solution: ['Firewall'],
    about: 'A controlled internet edge for every site of a hospital group.',
    work: ['Assessment and planning across sites', 'Firewall configuration and deployment', 'Documentation and handover'],
    tech: 'FortiGate'
  },
  {
    year: '2026',
    title: 'Web application firewall implementation',
    sector: 'Banking',
    type: 'Implementation',
    solution: ['WAF'],
    about: 'Protection for the web applications of a state financial institution.',
    work: ['Assessment and planning', 'Configuration and testing', 'Documentation and handover'],
    tech: 'Imperva WAF'
  },
  {
    year: '2024 to 2026',
    title: 'Managed security services for a bank DMZ',
    sector: 'Banking',
    type: 'Managed service',
    solution: ['Firewall', 'WAF', 'IPS', 'DDoS protection', 'Load balancing', 'CDN'],
    about: 'Round-the-clock security operations for the internet-facing zone of a national bank.',
    work: ['24/7 monitoring and incident response', 'Firewall policy and IPS signature tuning', 'Root cause analysis and reporting'],
    tech: ''
  }
];
