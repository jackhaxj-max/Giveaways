// Current affairs for CGL Mains. Plain data, read by app.js (caPage).
// Every month has the same 7 MANDATORY (hot) topics first, then the rest in priority order.
// status: 'ready' = complete, 'partial' = some items loaded, 'pending' = not yet added.
const CA_MANDATORY=["Appointments","Schemes & Policies","International Relations","Awards & Honours","Reports & Indices","State News","National News & MoUs"];

const CA_MONTHS=[
 {m:"July 2026",src:"SSC Panacea monthly magazine (July)",sections:[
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
 {m:"November 2026",src:"SSC Panacea monthly magazine (November)",sections:[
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
