Sustainify Proof of Concept (POC) Requirements Document 

**Company:** Comicential **Last Updated:** 02.04.2026 

1. Overview 

Sustainify is a platform designed to empower users to make sustainable choices in their daily lives, in a simple and meaningful way. The core vision is to provide transparency, guidance and actionable insights that empower consumers to identify and implement changes to their home that will significantly reduce their environmental footprint and lower their cost of living. The platform achieves this by gathering dynamic information, from multiple data points to measure the current carbon footprint of a household. It uses this information to produce AI based recommendations that guide users towards the right sustainable household products, services, and behaviours to suit their personal needs in the most effective way - from sustainable suppliers that are matched to the requirement. 

Context of the Proof of Concept (PoC) 

A PoC for Sustainify will play an important role in demonstrating the platform's potential, offering a tangible prototype that showcases its core functionality, user experience, and value to household users as well as partners, including commercial organisations. This PoC will enable Sustainify to effectively communicate and display how the platform not only serves individual users but also provides actionable household sustainability data that benefits organisations by providing access to a target audience for sustainable product and service providers. In addition to this, the knowledge that is collected through the platform will be an instrument for government agencies and regulatory bodies to measure household Sustainability at a country and regional level, and also inform actions to drive lower carbon emissions on a broader scale. The PoC is an important part of communicating the 'why', 'what' and 'how' Sustainify works and will be used to engage and on-board partners as part of the Sustainify go-to-market strategy. 

Platform Target Audience 

* Cost and/or Eco-conscious householders who are looking for actionable insights to live a more sustainable life and achieve cost efficiencies - on an ongoing basis. 


* Brands and businesses that want to showcase their sustainability efforts and connect with conscious consumers in the Sustainify marketplace (e.g. utility companies such as ESB, Bord Gais). 


* Government agencies, bodies and businesses that have a responsibility to reduce the carbon footprint within their country or region (e.g. SEAI, utility companies, financial institutions, etc). 



Platform Goals 

* Provide independent actionable insights that enlighten householders and enable them to make informed decisions about actions, products and services that will lower their household carbon emissions and reduce their living costs. 


* Engage users by offering recommendations tailored to their behaviours, values, and preferences, based on actual user data and AI analysis. 


* Facilitate connections and transactions between eco-conscious consumers and sustainable service providers. 


* Track, measure and constantly improve impact to motivate users and show the effectiveness of their sustainable choices on an ongoing basis. 



Key Objectives for PoC 

* Build a digital twin/property model based on real data. 


* Demonstrate AI-driven personalized sustainability advice. 


* Show clear ROI and environmental impact calculations. 


* Validate the B2B2C model with utility partner benefits. 


* Ensure GDPR compliance and user trust from day one. 


* Define and agree the tech-stack used for the first version to be launched, with a preference to use European Tech where feasible. 



Purpose of the PoC 

* Demonstrate the platform's core AI-driven personalization engine. 


* Validate the data collection and integration approach. 


* Show tangible value to both household users and partners (e.g. utility partners). 


* Provide a foundation for securing additional funding and partnerships. 



Success Metrics 

* User can receive personalized recommendations within 2 minutes. 


* AI generates at least 5 actionable insights per property. 


* Clear ROI calculation for top 3 recommendations. 


* Demonstrate potential for 10x higher conversion vs traditional channels. 



---

2. Specifications 

The design of the PoC should follow SaaS best practice design principles. This should also align to the Sustainify brand guidelines and be inspired by the Sustainify mission - to simplify the path to household sustainability for individuals, empowering them to take tangible and impactful steps towards a more sustainable lifestyle, while also reducing their cost of living. 

Design Principles 

1. 
**AI-Native & Agentic Based Design:** Design follows AI-native and agentic based design principles application, ensuring modularity, scalability, and rapid iteration. 


2. 
**Sustainify Brand Integration:** Visuals, tone, and interaction flows will reflect the brand's mission of simplifying household sustainability while enabling cost savings and lifestyle enhancement. 



Core Feature List 

1. App Landing Page (Agent-Guided) 

* AI-powered onboarding with agentic interaction (via Suzi - the AI agent) that dynamically adjusts messaging and visuals based on user behavior and profile. 


* Integration of video explainers and climate impact simulators tailored to user locality and lifestyle. 



2. Eircode+ Submission & Geo-AI Mapping 

* Eircode triggers geo-intelligence: retrieves property data from national databases (e.g., SEAI, property registries). 


* Electricity MPRN, Gas GPRN and SEAI BER Certificate Number (optional). 


* Agentic AI preloads potential issues, strengths, and sustainability constraints of the property based on local environment and planning data. 



3. GDPR Compliant Data Permissions 

* Consent options to include: SEAI Data (BER ratings, property characteristics), Electricity Usage Data (via ESB Networks/Utility supplier), Gas Usage Data (via Gas Networks Ireland). 


* Clear Privacy Messaging: "Your data is encrypted and never shared without explicit consent". 


* Consent Management: Easy opt-out and data deletion options. 



4. Suzi - AI Sustainability Agent (Agentic AI) 

* Multimodal interface (voice, text, gesture) via Suzi, an AI agent trained on sustainability domains. 


* Suzi can: Book appointments with retrofit experts, Guide users through funding/grant applications, Run real-time sustainability simulations, Provide nudges and progress tracking over time. 


* Analytics to provide advice, based on step-by-step action plans. 


* Prioritisation based on user budget constraints, environmental impact, and cost savings. 



5. Interactive 3D Property Model + Digital Twin 

* Generates a 3D Model/ digital twin using public aerial/maps datasets (or LIDAR/scanned images if available). 


* AI (Suzi) can "walk" users through their virtual home to explain inefficiencies and improvements. 


* Allows for sustainability simulations (e.g., adding insulation, installing solar, changing heating) to visualize ROI and environmental impact instantly: Carbon footprint calculation, Benchmarking against similar properties, Seasonal optimization tips, Behavior change recommendations. 



6. BER Real or AI-Inferred & Digital Property Logbook 

* Integration with SEAI for real BER or AI-inferred BER based on building characteristics and energy usage. 


* Explains what's impacting the rating and how to improve it through a step-by-step agent-led journey. 


* Graphical presentation based on industry standard BER and Advisory report standard. 


* Digital Property Logbook (Dynamic & Interoperable): Contains household asset registry (boilers, insulation, heating systems, panels, etc.) with service history. 


* Compatible with national Home Performance Index (HPI) and EU Passport for Buildings frameworks. 


* Allows users to share data with trusted third parties (e.g., retrofit providers, government bodies). 



7. Energy Resilience 

* Links to household asset register to inform an energy resilience module to communicate real-time/live distributed energy resources (DERs) to ensure critical load continuity during electrical grid or network outages. 


* Support a bidirectional API integration with the household's smart inverter and battery storage systems. 


* Support maintaining a dynamic energy resilience reserve which automatically adjusts battery storage based on forecasted grid instability. 


* Ensure reliability in a total network failure by maintaining household control capabilities enabling the householder to manage battery reserves locally. 


* The user interface (UI) will support dynamic energy resilience functionality, automated load sharing to prioritize essential circuits (e.g., critical life safety systems, medical equipment, refrigeration, heating etc.) via a logic-based asset register hierarchy. 


* Displays: Real-time/live monitoring with continuous visibility into power supply, distributed energy resources (DERs), and household microgrid status. 


* Automated proactive energy mitigation and control using AI-driven dispatch of battery energy storage systems or demand response programs when critical thresholds are reached. 


* Incident management & communication with electric providers, emergency services including secure data sharing. 


* Digital property logbook to support critical asset management and tracking of backup power assets (generators, solar panels fuel levels etc.). 



8. Sustainability Metrics Dashboard (AI-Powered) 

* Aggregates real-time data from utility APIs, smart meters, and user input. 


* Displays: Current carbon footprint (tons CO2/year), Energy efficiency rating (actual or AI-estimated), Benchmarking percentile, Potential savings (€ and CO2), Monthly/annual trends. 


* Agentic suggestions triggered by metric deviations (e.g., spike in energy prompts insulation tips). 



9. Sustainability Score & Focus Areas 

* AI generates a dynamic Sustainability Score with benchmarking against similar households. 


* Users can select focus areas (e.g., air quality, water efficiency, heating system) and get tailored plans. 



10. Personalised Sustainability Recommendations (Continuously Refreshed) 

* Recommendations evolve based on: Immediate actions (behavior changes), Short-term improvements (< €500), Medium-term upgrades (€500-5,000), Long-term investments (> €5,000). 


* For Each Recommendation: Estimated cost, Potential savings (€/year), CO2 reduction (kg/year), Payback period, Available grants/incentives, Verified supplier options. 


* Suzi presents these as actionable journeys (e.g., "Solar Journey," "Heating Upgrade Plan"). 



11. Financial Tools & Supplier Connections 

* 
**Financial Features:** Grant eligibility checker, Simple ROI calculator, Financing options overview, Total savings potential. 


* 
**Supplier Marketplace:** Pre-vetted supplier directory, Request quote functionality, Supplier ratings/reviews placeholder, Direct contact options. 



12. Utility Partner Dashboard 

* **Utility Metrics:** Active Households: 1,247; Engagement Rate: 73%; Avg. Energy Savings: 18%; Service Inquiries: +34%; Customer Satisfaction: 92%. 


* **Top Customer Actions:** BER Assessments: 234; Insulation Quotes: 187; Heat Pump Inquiries: 156. 


* 
**Benefits Demonstrated:** Customer engagement metrics, Lead generation for services, ESG impact reporting, Reduced customer acquisition costs. 



Architecture 

* 
**Overview:** Cloud-based web application, Responsive, API-ready architecture for future integrations, Secure data handling (encryption at rest and in transit). 


* 
**Data Management:** GDPR-compliant data storage, User consent tracking, Data retention policies, Export/deletion capabilities. 


* **Advanced AI & System Integration (Future Versions):**
* 
**Agentic AI Core:** Powered by models capable of multi-step planning, simulation, and autonomous follow-ups. 


* Suzi can execute tasks on behalf of the user within defined boundaries (e.g., applying for grants, scheduling assessments). 


* 
**ML-Based Behavior Insights:** Tracks habits over time to recommend improvements and highlight areas of sustainability decay. 




* 
**API Integrations:** SEAI / EPC databases, Utility APIs (electricity, gas, water), Retrofit contractor platforms, Government funding & incentive platforms. 



Optional Advanced Features (Future Versions) 

1. 
**Gamification Engine:** Earn points, badges, or even carbon credits via blockchain-backed carbon ledgers. 


2. 
**Community Feed:** Connects users in the same locality to share tips, resources, and success stories. 


3. 
**Marketplace:** Curated marketplace of verified retrofit providers, energy devices, and eco-products with ratings and sustainability scores. 



---

3. Development Approach 

1. MVP Priorities 

* 
**Core User Journey (Must Have):** Onboarding with data collection, AI-generated recommendations, Basic dashboard, Simple supplier connections. 


* 
**Utility Value Demo (Must Have):** Partner dashboard mockup, Engagement metrics, ROI demonstration. 



2. Enhanced Features (Nice to Have) 

* 3D property visualization. 


* Advanced gamification. 


* Real-time API integrations. 


* Community feature. 



Deliverables 

1. 
**Functional Prototype:** Working web application, Core user journey implementation, AI recommendation engine, Basic utility dashboard. 


2. 
**Documentation:** Technical architecture document, API documentation (for future integrations), User flow diagrams, Deployment guide. 


3. 
**Demonstration Materials:** Investor demo mode. 



---

4. Milestones, Commercial Considerations & Award Criteria 

The design and delivery for the PoC will be based on the following milestones: 

| Activity | Due Date |
| --- | --- |
| PoC Design Submitted, Reviewed & Approved | 2 weeks from the date of this document. |
| PoC Design & Build First Iteration Complete | 3 weeks (from design approval) + |
| User Testing, Feedback, Iterations Complete | 4 weeks (from first iteration) + |
| Final Review & Sign-Off Complete | 1 week (from UAT completion) + |
| <br>(Table Content References: )

 |  |

Commercial Considerations 

* The maximum budget available for this work is €10,000, based on an approved innovation voucher. 


* 
**VAT Exemption:** It is assumed that this work is VAT exempt, on the basis of working with an educational institute. 



Award Criteria 

For the purpose of awarding this work, the decision will be influenced by several factors including: 

* High quality deliverables, within the defined timeline. 


* Ease of communication, coordination and tracking of activities. 



---

5. Supporting Information 

To support the development of the PoC, there are various artefacts available. These include: 

* Website link: [https://sustainify.ie/demo/](https://sustainify.ie/demo/) and [https://sustainify.ie/demo-supplier/](https://sustainify.ie/demo-supplier/) 


* High-level concept animated video (available on request). 


* Storyboards. 


* Reference Links: [https://yourretrofit.ie](https://yourretrofit.ie) 



Sample Recommendations 

Example personalized insights Suzi might generate: 

* "Based on your D-rated BER and 4,500 kWh annual usage, upgrading to A-rated insulation would save €782/year with a 6.4-year payback". 


* "Your home uses 23% more heating than similar properties. Installing a smart thermostat (€250) could save €186/year". 


* "You qualify for €3,500 in SEAI grants for heat pump installation". 



### Visual Artifact References (Storyboards & Reports)

* 
**Storyboard 1:** Householder login (Sustainify website/app -> Eircode -> Springboard Menu). 


* 
**Storyboard 2:** Householder digital property logbook. 


* 
**Storyboard 3:** Householder property sustainability metrics dashboard (Map zooming into 3D model of a house in Dublin with energy rating displayed). 


* 
**Storyboard 4:** Household sustainability score and focus areas selection (Green Score). 


* 
**Storyboard 5:** Personalised Sustainability Recommendations (Flexible to change logos as required e.g. ESB, Bord Gais). 


* 
**Storyboard 6:** Sample BER Cert & Advisory Report (Building Energy Rating C1, 10 Drynam View Kettles Lane Kinsealy Co. Dublin, Eircode K67DY01, valid until 04/07/2035). The report highlights CO2 emissions indicators (e.g., calculated annual CO2 emissions of 28.49 kgCO2/m2/yr) and provides an upgrade package to stop losing money on energy bills with a potential performance jump to A3. 



Timelines & Contact Details 

* Please contact sustainify.ie@gmail.com for any additional information or queries that you may have. 


* If you are interested in the delivery of the Sustainify PoC, please respond to the email address above with a summary of your planned approach, along with a delivery timeline, supporting information and commercials on or before 12pm on Friday, 22nd August 2025. 



---

6. Terms & Conditions 

By submitting a response to this requirements document, your company agrees to the following terms and conditions: 

1. 
**Confidentiality Agreement (NDA):** Before submitting any proposal or engaging in detailed discussions, your company is required to sign a Non-Disclosure Agreement (NDA) to ensure that all proprietary information, including but not limited to project details, business strategies, and any sensitive data shared by Sustainify, remains confidential. The NDA will protect both parties and ensure that no information is disclosed to third parties without prior written consent from Sustainify. 


2. 
**Proposal Submission:** All proposals must be submitted in writing by the deadline specified in the requirements document. The proposal should include a clear scope of work, timeline, pricing, and any relevant terms that may apply. Any deviations from the initial requirements must be clearly stated and justified in the proposal. 


3. 
**Non-Binding Nature:** Submission of a proposal in response to the requirements document does not constitute a binding agreement or acceptance of any terms by Sustainify. Sustainify reserves the right to review all submissions and choose the company that best aligns with its needs. Sustainify is not obligated to select any company solely based on the proposal submitted. 


4. 
**Intellectual Property:** Any intellectual property (IP) or proprietary materials submitted as part of the proposal shall remain the property of the submitting company unless otherwise agreed in writing. Any IP or deliverables created specifically for Sustainify as part of the project will be owned by Sustainify, and ownership rights will be transferred upon full payment of the agreed fees, unless otherwise stated in the final contract. 


5. 
**Compliance with Legal and Ethical Standards:** Companies must ensure that all proposed work complies with relevant legal, ethical, and sustainability standards, especially in alignment with the Sustainify mission statement. 


6. 
**Right to Withdraw:** Sustainify reserves the right to withdraw or modify the requirements document at any time, without prior notice, and without any liability to companies that have submitted proposals. 


7. 
**Non-Exclusive Discussions:** Sustainify reserves the right to enter into discussions with multiple companies at any stage of the process. Submission of a proposal does not guarantee exclusivity or further engagement. 


8. 
**Governing Law:** These terms and any contractual arrangements made thereafter shall be governed by and interpreted in accordance with the laws of [Insert applicable jurisdiction], and any disputes shall be subject to the exclusive jurisdiction of the courts of [Insert applicable jurisdiction].