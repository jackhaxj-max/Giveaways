// Current affairs for CGL Mains. Plain data, read by app.js (caPage).
// Every month has the same 7 MANDATORY (hot) topics first, then the rest in priority order.
// status: 'ready' = complete, 'partial' = some items loaded, 'pending' = not yet added.
const CA_MANDATORY=["Appointments","Schemes & Policies","International Relations","Awards & Honours","Reports & Indices","State News","National News & MoUs"];

const CA_MONTHS=[
 {m:"July 2026",slug:"july-2026",pdf:"1Uos7RILLpiwasYIw16KZvW_HQapcTuX6",src:"SSC Panacea monthly magazine (July)",sections:[
  {t:"Appointments",mand:true,st:"ready",qa:[
   ["National Commission for Minorities chairperson","Harjit Singh Grewal (succeeded Iqbal Singh Lalpura; Cabinet Minister rank)"],
   ["Education Ministry (additional charge) after Dharmendra Pradhan resigned","Pralhad Joshi"],
   ["NITI Aayog CEO","Anurag Jain (succeeded B.V.R. Subrahmanyam; 2-year term)"],
   ["Foreign Secretary extension","Vikram Misri, 1 year up to 14 July 2027"],
   ["Central Board of Direct Taxes chairman, extended","Ravi Agrawal, 1 July to 31 Dec 2026"],
   ["Reserve Bank of India Executive Director from 1 July 2026","Ravi Shankar"],
   ["Financial Intelligence Unit–India director","Satya Pal Kumar"],
   ["IFSCA chairperson (regulates GIFT City)","K. Rajaraman"],
   ["Vice Chief of Army Staff","Lt Gen Sandeep Jain"],
   ["51st Vice Chief of Air Staff (from 1 July 2026)","Air Marshal Ashutosh Dixit"],
   ["Geological Survey of India, 54th DG (first woman DG)","Varsha Ashok Aglawe (charge 31 July 2026; succeeded Asit Saha)"],
   ["Interim President, International Chess Federation","Viswanathan Anand"],
   ["India's Ambassador to North Korea","Sanjeev Jain"],
   ["India's Ambassador to Qatar","Dr K. Srikar Reddy"],
   ["Ministry of Earth Sciences Secretary","Dr Srinivasa Kumar Tummala"],
   ["Ministry of Panchayati Raj Secretary","Vineet Joshi"]
  ]},
  {t:"Schemes & Policies",mand:true,st:"pending",qa:[]},
  {t:"International Relations",mand:true,st:"partial",qa:[
   ["Nauru renamed to","Republic of Naoero (31 July 2026); capital Yaren; code NRO"],
   ["India became the WTO fisheries-subsidies agreement's member number","123rd (in force 15 Sep 2025)"],
   ["UNCTAD 9th Consumer Protection session","Geneva; chaired by India through Nidhi Khare; launched UN Principles for Consumer Product Safety"],
   ["Venezuela's Rome Statute withdrawal notice","Under Article 127; effective after 1 year"],
   ["UNESCO World Heritage List, 48th session, added","Mount Olympus (Greece) and D-Day Landing Beaches (France)"],
   ["49th Codex Alimentarius Commission","Geneva; India led adoption of 7 standards"],
   ["Sarnath UNESCO inscription","45th Indian World Heritage Site, 48th World Heritage Committee, Busan, 25 July 2026"],
   ["Guardian of the Blue Horizon","Honour given to PM Modi by Seychelles on 28 June 2026 (50 years of diplomatic ties)"],
   ["South China Sea","14 nations reaffirmed the 2016 Arbitral Award; rejected China's Nine-Dash Line"]
  ]},
  {t:"Awards & Honours",mand:true,st:"partial",qa:[
   ["Lokmanya Tilak National Award 2026","Ajit Doval (National Security Adviser)"]
  ]},
  {t:"Reports & Indices",mand:true,st:"partial",qa:[
   ["BIMCO-ICS Seafarer Workforce Report 2026","Top supplier: Philippines; India 2nd with 311,936 seafarers (12.16% of global workforce)"],
   ["Environmental Performance Index 2026 (Yale)","177 countries; 1st Estonia (74.79); India 176th (22.46)"],
   ["Global Liveability Index 2026 (EIU)","173 cities; 1st Copenhagen; New Delhi 120th, Mumbai 121st, Chennai 123rd, Bengaluru 127th"],
   ["SDG Index 2026 (UN SDSN)","1st Finland; India 94th of 169 (68.33/100), up from 99th, its highest-ever rank"],
   ["Global Passport Index 2026","Top 3: Sweden, Switzerland, Finland; India 125th"],
   ["Time Out World's Happiest Cities 2026","Jaipur 6th globally (only Indian city in top 10)"],
   ["UNCTAD FDI Report: India's FDI in 2025","USD 39 billion, up 44% year-on-year"],
   ["Investment Friendliness Index 2025–26 (NITI Aayog)","Top 5: Gujarat, Maharashtra, Tamil Nadu, Goa, Odisha"],
   ["BioEconomy Growth Fund 2026–2035 (NITI roadmap)","₹50,000 crore"],
   ["Market Distortions Performance Index 2023: India's rank","57th (was 82nd in 2010); linked to GST, IBC and regulatory reforms"],
   ["UN Scientific Report on AI","First report of the Independent International Scientific Panel on AI; focused on global computing-power gap and India's IndiaAI Mission"]
  ]},
  {t:"State News",mand:true,st:"pending",qa:[]},
  {t:"National News & MoUs",mand:true,st:"partial",qa:[
   ["India–Australia 3rd Annual Summit","Concluded with 18 major agreements"],
   ["Overseas campuses announced","Flinders University (Bengaluru); Victoria University (Gurugram)"],
   ["India's first hydrogen fuel cell train","Jind–Sonipat route, Haryana; 89 km; 110 km/h design; 2 PEM power cars + 8 trailers; largest H2 refuelling at Jind (3,000 kg storage)"],
   ["PM Surya Ghar: Muft Bijli Yojana World Bank funding","$890 million"],
   ["First direct commercial freight train, India–Nepal rail transit","Kolkata Port to Biratnagar; 40 wagons of canola"],
   ["India's Tiger population","3,682 wild tigers across 58 Tiger Reserves; Global Tiger Day 29 July"],
   ["RBI Integrated Ombudsman Scheme","Effective 1 July 2026; compensation up to ₹30 lakh (consequential loss) and ₹3 lakh (mental agony)"],
   ["EPFO 3.0","Auto-settlement limit raised to ₹5 lakh; online advance claims settled within 3 working days"]
  ]},
  {t:"Defence",mand:false,st:"pending",qa:[]},
  {t:"Summits, Meetings & Conferences",mand:false,st:"pending",qa:[]},
  {t:"Science & Technology",mand:false,st:"partial",qa:[
   ["AI for Good Global Commission","ITU and Salesforce; co-chair Paul Kagame; vice-chair Doreen Bogdan-Martin; Indian members incl. Mukesh Ambani, Sunil Bharti Mittal"],
   ["OpenAI GPT-5.6","Evaluated under the US Department of Commerce AI safety framework"]
  ]},
  {t:"Sports",mand:false,st:"pending",qa:[]},
  {t:"Economy, Banking & Finance",mand:false,st:"partial",qa:[
   ["Ombudsman escalation","Customer generally waits 30 days for the financial entity's reply; complaint escalation within 90 days"],
   ["EPF withdrawal","Minimum 25% balance while employed; 75% max withdrawable; 12 months' service for most advances"]
  ]},
  {t:"Books & Authors",mand:false,st:"pending",qa:[]},
  {t:"Obituaries",mand:false,st:"pending",qa:[]},
  {t:"Important Days & Themes",mand:false,st:"pending",qa:[]},
  {t:"Miscellaneous",mand:false,st:"pending",qa:[]}
 ]},
 {m:"August 2026",slug:"august-2026",pdf:"1SQgDI32f7nKSOqUHxS11jp6UKcinuohi",src:"SSC Panacea monthly magazine (August), partial",sections:[
  {t:"Appointments",mand:true,st:"ready",qa:[
   ["Director General, Geological Survey of India (54th, first woman DG)","Varsha Ashok Aglawe"],
   ["Controller General of Defence Accounts","Alka Nangia Arora"],
   ["Deputy Chief of Naval Staff","Vice Admiral A.N. Pramod"],
   ["Deputy Chief of the Air Staff","Air Marshal Tejpal Singh"],
   ["Director General Naval Operations","Vice Admiral Manish Chadha"],
   ["Acting Central Vigilance Commissioner","A.S. Rajeev"],
   ["Enforcement Directorate Director (extended to 13 Aug 2027)","Rahul Navin"],
   ["Cabinet Secretary (extended to 30 Aug 2027)","T.V. Somanathan"],
   ["Union Home Secretary (extended to 22 Aug 2027)","Govind Mohan"],
   ["Secretary, Department of Higher Education","Deepti Gaur Mukerjee"],
   ["Secretary, Ministry of Corporate Affairs","Pallavi Jain Govil"],
   ["Secretary, Ministry of Youth Affairs","Sunil Paliwal"],
   ["Chairman, Maharashtra Lokayukta","Justice Sunil Balkrishna Shukre"],
   ["Director General, Armed Forces Medical Services","Air Marshal Sandeep Thareja"],
   ["CEO, IndiGo Airlines","Willie Walsh"],
   ["India's Ambassador to Iran","Vishwesh Negi"],
   ["India's Ambassador to Switzerland","Soumendu Bagchi"],
   ["India's Ambassador to Iraq","Ajay A. Kumar"],
   ["India's High Commissioner to Eswatini","Anand Prakash"],
   ["President of Hungary","András Baka"],
   ["Re-elected President of Zambia","Hakainde Hichilema (check against source)"],
   ["23rd President of Bangladesh","Mirza Fakhrul Islam Alamgir (flagged for verification)"],
   ["RBI Central Board, Director (former ISRO Chairman)","S. Somanath"],
   ["RBI Central Board, Director","Anand Mahindra"],
   ["Recommended Chief Justice, Calcutta High Court","Justice Ravindra V. Ghuge"],
   ["Recommended 50th Chief Justice, Bombay High Court","Justice Mahesh Chandra Tripathi"]
  ]},
  {t:"Schemes & Policies",mand:true,st:"partial",qa:[
   ["UPI completed 10 years (launched 25 Aug 2016 by NPCI)","24,162 crore transactions worth ₹314 lakh crore in FY 2025-26; ~49% of global real-time payment volume (2025); July 2026 record 2,366 crore transactions worth ₹29.88 lakh crore; live in 11 countries"],
   ["e-Shram: 5 years (launched 26 Aug 2021, Labour Ministry)","31.89 crore registrations by Aug 2026; 12-digit UAN; One-Stop Solution (21 Oct 2024) integrates 15 schemes; 22 languages via Bhashini"],
   ["PM Jan Dhan Yojana: 12 years (launched 28 Aug 2014)","59.09 crore accounts by 19 Aug 2026; ₹3.17 lakh crore deposits; 41.29 crore RuPay cards; 55.7% accounts held by women; 77.8% rural and semi-urban"],
   ["Samudra Manthan (deep-sea exploration)","₹85,000 crore earmarked (flagged: check against Cabinet approval figure)"],
   ["Annapoorani Super Six LPG scheme (Tamil Nadu)","LPG cylinder reimbursement through DBT from January 2027"],
   ["Swami Vivekananda Yuva Sashaktikaran Yojana (UP)","Purchase of 25 lakh tablets, ₹2,374.60 crore"],
   ["PRD Cashless Chikitsa Yojana (UP, Gorakhpur)","Cashless treatment up to ₹5 lakh per year for PRD personnel"],
   ["Mukhyamantri Yuva Bhavishya Nirman Yojana (Uttarakhand)","Free online coaching for competitive exams"],
   ["NextGen Dial-112 (Telangana)","AI-enabled emergency platform; 18 services; AI drones"]
  ]},
  {t:"International Relations",mand:true,st:"partial",qa:[
   ["Colombia earthquake (7.4 magnitude)","Near San José del Palmar, Chocó; National Emergency declared; 100+ deaths"],
   ["Nepal flash floods (Bhotekoshi and Lhende Khola)","After avalanche; 95+ deaths; India sent IAF C-130J with 10 tonnes of relief"],
   ["Guatemala: Fuego Volcano","Erupted; Orange Alert; nearby villages evacuated"],
   ["Hurricane Lala","Category 1 near Hawaii's Big Island; 75 mph winds"]
  ]},
  {t:"Awards & Honours",mand:true,st:"partial",qa:[
   ["Dirac Medal 2026 (ICTP)","Prof. Deepak Dhar (India); shared with Bernard Derrida, Marc Mézard and Haim Sompolinsky"],
   ["COSPAR Vikram Sarabhai Medal 2026","Dr Annapurni Subramaniam: 4th Indian, 3rd woman; joint award by COSPAR and ISRO"],
   ["International Linguistics Olympiad 2026","India: 1 Gold (Shrilakshmi Venkatraman), 3 Bronze, 1 Honourable Mention"],
   ["UN Medals","210 Indian peacekeepers in UNMISS, South Sudan"],
   ["Sri Lanka's highest State honour","L. Subramaniam (violinist)"],
   ["Nishan-e-Imtiaz (Pakistan)","Proposed for Mumbai-based Parsi doctors; a proposal only, not conferred"],
   ["National Sports Awards 2025: Arjuna Award","17 sportspersons; no Khel Ratna awarded"],
   ["National Sports Awards 2025: Dronacharya","Parveer Singh, Chhote Lal Yadav, Neha Nandkumar Chavan"],
   ["Rashtriya Khel Protsahan Puruskar","Army Paralympic Node, Pune"],
   ["Sangeet Natak Akademi Fellowships and Awards 2024-25","115 performing artists"]
  ]},
  {t:"State News",mand:true,st:"partial",qa:[
   ["Rajasthan: school infrastructure roadmap","₹12,500 crore; 3,587 new schools and 83,783 classrooms"],
   ["Tamil Nadu: organ donation","Led India in deceased organ donation with 266 donors"],
   ["Tamil Nadu: Tamil Thai Vazhthu","Made mandatory as the first song at official events"],
   ["Tamil Nadu: maternity leave","365 days for women government employees with a third child"],
   ["Tamil Nadu: elephant corridors","3 notified in Cauvery North Wildlife Sanctuary"],
   ["Tripura: first mustard honey shipment","To Dubai through APEDA"],
   ["Uttar Pradesh: supplementary budget 2026-27","₹59,019.54 crore; over 70% for capital expenditure"],
   ["Uttar Pradesh: Parichha Weir (Betwa, Jhansi)","Declared a World Heritage Irrigation Structure"],
   ["Uttar Pradesh: UP Startup Policy 2026","Over 24,000 startups and 8 unicorns"],
   ["Uttar Pradesh: maternity leave policy","180 days, available twice during service"],
   ["Uttarakhand: High Court relocation","Nainital to Haldwani (Lamachaur site)"],
   ["Uttarakhand: Agniveer Employment Cell","Jobs and career guidance for discharged Agniveers"],
   ["West Bengal: Durand Cup 2026","Won by East Bengal; first Kaushal Mahotsav at Balurghat; Arjun Bahini disaster-response force of Agniveers"]
  ]},
  {t:"National News & MoUs",mand:true,st:"partial",qa:[
   ["80th Independence Day (15 Aug 2026)","PM addressed the nation from the Red Fort for ~75 minutes; 150 years of Vande Mataram"],
   ["Saptadhara (PM's 7 streams of development)","Manufacturing; Farming & Food Processing; Technology & Innovation; Gati Shakti; Raksha Shakti; Green & Blue Economy; Soft Power"],
   ["21-gun salute","Used indigenous 105 mm Light Field Guns; 1721 Field Battery (Ceremonial)"],
   ["Women's reservation","33% in Lok Sabha and State Assemblies under Nari Shakti Vandan Adhiniyam (subject to conditions)"],
   ["Nuclear energy target","100 GW by 2047"],
   ["Piped gas coverage","700+ cities, up from about 70 before 2014"],
   ["Railway electrification","100% (as stated in the Independence Day speech)"]
  ]},
  {t:"Reports & Indices",mand:true,st:"pending",qa:[]},
  {t:"State News (more states)",mand:true,st:"pending",qa:[]},
  {t:"Defence",mand:false,st:"pending",qa:[]},
  {t:"Summits, Meetings & Conferences",mand:false,st:"pending",qa:[]},
  {t:"Science & Technology",mand:false,st:"pending",qa:[]},
  {t:"Sports",mand:false,st:"pending",qa:[]},
  {t:"Economy, Banking & Finance",mand:false,st:"pending",qa:[]},
  {t:"Books, Obituaries, Days & Themes, Miscellaneous",mand:false,st:"pending",qa:[]}
 ]},
 {m:"September 2026",slug:"september-2026",pdf:"1dl2iLgHmn6rj92BJzttaYFCbxgt6MUkD",src:"SSC Panacea monthly magazine (September), not yet added",sections:[
  {t:"Appointments",mand:true,st:"pending",qa:[]},
  {t:"Schemes & Policies",mand:true,st:"pending",qa:[]},
  {t:"International Relations",mand:true,st:"pending",qa:[]},
  {t:"Awards & Honours",mand:true,st:"pending",qa:[]},
  {t:"Reports & Indices",mand:true,st:"pending",qa:[]},
  {t:"State News",mand:true,st:"pending",qa:[]},
  {t:"National News & MoUs",mand:true,st:"pending",qa:[]},
  {t:"Other topics (priority order)",mand:false,st:"pending",qa:[]}
]},
{m:"October 2026",slug:"october-2026",pdf:"1ah3HsZzeUUNLp6_86lPRFyuo0tozBWFs",src:"SSC Panacea monthly magazine (October), not yet added",sections:[
  {t:"Appointments",mand:true,st:"pending",qa:[]},
  {t:"Schemes & Policies",mand:true,st:"pending",qa:[]},
  {t:"International Relations",mand:true,st:"pending",qa:[]},
  {t:"Awards & Honours",mand:true,st:"pending",qa:[]},
  {t:"Reports & Indices",mand:true,st:"pending",qa:[]},
  {t:"State News",mand:true,st:"pending",qa:[]},
  {t:"National News & MoUs",mand:true,st:"pending",qa:[]},
  {t:"Other topics (priority order)",mand:false,st:"pending",qa:[]}
]},
{m:"November 2026",slug:"november-2026",pdf:"1JgOMyd0rNrs_lkJa8ZBpqlW31O-RT09f",src:"SSC Panacea monthly magazine (November)",sections:[
  {t:"Quick revision: 35 most likely questions",mand:false,st:"ready",qa:[
   ["CCPI 2027 top (ranks 1–3 vacant)","Denmark (4th)"],
   ["India in Climate Risk Index 2027 (1996–2025)","10th"],
   ["Booker Prize 2026","M. John Harrison, \"The End of Everything\""],
   ["Super Swachh League 2025-26","Navi Mumbai"],
   ["Golden Peacock, IFFI 2026","Aquí (Portugal–France)"],
   ["Earthshot Prize 2026, Clean Our Air","Mahindra Last Mile Mobility"],
   ["First Indian to get the Oskar Klein Medal","Ashoke Sen"],
   ["India in UN E-Government Survey 2026","80th"],
   ["India in Asia Power Index 2026","3rd (Lowy Institute)"],
   ["Best Indian university, QS Asia 2027","IIT Delhi (66th)"],
   ["29th Chief of the Air Staff","Air Chief Marshal Ashutosh Dixit"],
   ["New NCLAT Chairperson","Justice Rajesh Bindal"],
   ["Next ECB President","Pablo Hernández de Cos (Spain)"],
   ["India's 100th Chess Grandmaster","Anuj Shrivatri (MP)"],
   ["Youngest F1 World Champion","Kimi Antonelli (20)"],
   ["First Indian woman to win gold at Senior World Wrestling","Manisha Bhanwala"],
   ["Fastest List-A double century","Vaibhav Sooryavanshi, 52 balls"],
   ["First Indian bowler with 400 T20 wickets","Yuzvendra Chahal"],
   ["India's first Organic Fisheries Cluster","Soreng, Sikkim"],
   ["First 100% organic UT","Ladakh"],
   ["First State to declare a State Amphibian","Karnataka (Malabar Tree Toad)"],
   ["India's first MCR2030 Resilience Hub","GIFT City, Gujarat"],
   ["Country that named Cyclone Akvan","Iran"],
   ["VISTAR scheme outlay (MoSPI)","₹4,371.10 crore"],
   ["DRDO missile tested 5 Nov from Abdul Kalam Island","Pralay"],
   ["MALABAR 2026 venue","Yokosuka, Japan"],
   ["Collins Word of the Year 2026","Mogging"],
   ["116th member of the International Solar Alliance","Bahamas"],
   ["33rd country to produce nuclear power","Bangladesh (Rooppur)"],
   ["National Press Day","16 November"],
   ["COP31 (UNFCCC) venue","Antalya, Türkiye"],
   ["1st SCO Civilisational Dialogue Forum venue","Purana Qila, New Delhi"],
   ["Interim CEO of NVIDIA after Jensen Huang resigned","Colette Kress"],
   ["Gross GST collection, October 2026","₹2.31 lakh crore (+22.9%)"],
   ["CGFMU corpus extended till 2031","₹5,000 crore (Mudra loans of ₹12.6 lakh crore)"]
  ]},
  {t:"Full notes (Appointments, Schemes, International, Awards, Indices, State, National, Defence, Summits, S&T, Sports, Economy, Books, Obituaries, Days, Misc.)",mand:true,st:"pending",qa:[]}
 ]}
];
