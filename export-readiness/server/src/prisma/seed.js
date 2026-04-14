// Run with: node src/prisma/seed.js
// Creates all users, pillars, core questions, sector overlays, and recommendation rules

const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  const adminPass  = await bcrypt.hash('admin123', 10)
  const expertPass = await bcrypt.hash('expert123', 10)

  await prisma.user.upsert({ where: { email: 'admin@era.jo' }, update: {}, create: { name: 'Admin User', email: 'admin@era.jo', password: adminPass, role: 'ADMIN' } })
  await prisma.user.upsert({ where: { email: 'expert@era.jo' }, update: {}, create: { name: 'Export Expert', email: 'expert@era.jo', password: expertPass, role: 'EXPERT' } })
  console.log('✅ Users created')

  const pillarsData = [
    { name: 'Product Performance', order: 1, weight: 1.0, sections: [{ name: 'Product Readiness', order: 1, weight: 1.0, questions: [
      { number: '1.1', order: 1, questionText: 'Product lines: To which extent the company has a series of different products which form a group, all made by the same company that appeal to different market segments?', helpText: '◼ 1: Limited to 1 product\n◼ 2: Up to 3 products but designed and produced only to serve the local market\n◼ 3: More than 3 products but designed and produced only to serve the local market\n◼ 4: More than 3 products designed for the market but could be customized to serve different external markets\n◼ 5: A wide range of products with high capability to export to different export markets' },
      { number: '1.2', order: 2, questionText: 'To which extent the company has sufficient export capacity (or reliable subcontracting) to ensure timely delivery?', helpText: '◼ 1: Limited capacity to stock or sub-contract\n◼ 2: Availability of 2-3 months of sales in stock without subcontracting\n◼ 3: Availability of 2-3 months of sales in stock with subcontracting options\n◼ 4: High capacity of products stock and multiple subcontracting channels\n◼ 5: High capacity of products stock, multiple subcontracting channels, distributors in target markets' },
      { number: '1.3', order: 3, questionText: 'To which extent the packaging quality is suitable for export?', helpText: '◼ 1: No capability to develop suitable packaging to meet export market requirements\n◼ 2: Limited capability to develop specific packaging options\n◼ 3: Able to develop specific packaging options with limited customization\n◼ 4: Able to develop specific packaging options with full customization\n◼ 5: High capability and innovative solutions to produce packaging options with full customization' },
      { number: '1.4', order: 4, questionText: 'To which extent does the labelling meet the target market requirements and international standards?', helpText: '◼ 1: Primitive labelling which does not meet any market requirements\n◼ 2: Labelling with some information but does not meet any market requirements\n◼ 3: Labelling with information for the local market\n◼ 4: Labelling with information that partially meets international standards\n◼ 5: Labelling has the full information that meets international standards and the target markets' },
      { number: '1.5', order: 5, questionText: 'To which extent does the quality of products meet customer satisfaction in the local/target market?', helpText: 'The scoring should be based on:\n◼ Results of customer satisfaction surveys and feedback\n◼ Number of quality complaints\n◼ The rate of minimal rejected/returned products' },
      { number: '1.6', order: 6, questionText: 'To which extent do the products have competitive advantage?', helpText: '◼ 1: Rivals have competitive advantage over the company products\n◼ 2: Very traditional product and no obvious competitive advantages\n◼ 3: Product has a competitive advantage in the local market only\n◼ 4: Product has a single competitive advantage in the local/export markets\n◼ 5: Product has several competitive advantages over similar products in local and export markets' },
      { number: '1.7', order: 7, questionText: 'To which extent does the company invest in product or process adaptations to match export market requirements?', helpText: '◼ 1: No R&D or development efforts whatsoever\n◼ 2: Introduced 1 new product in the local market during the past 3 years\n◼ 3: Introduced 2-3 new products in the local market during the past 3 years\n◼ 4: Introduced 4-5 new products in the local/export markets during the past 3 years\n◼ 5: High investment in R&D activities reflected by introducing new products on a regular basis' },
      { number: '1.8', order: 8, questionText: 'To which extent has the company been successful in exporting products in the last three years?', helpText: '◼ 1: No exports reported\n◼ 2: Minimum of 1 product exported to 1 market\n◼ 3: More than 1 product to one market\n◼ 4: Exported 1 product to different markets\n◼ 5: Exported a wide range of products to a variety of markets' },
      { number: '1.9', order: 9, questionText: 'Does the company use modern production technology?', helpText: '◼ 1: The machines are old, outdated, and there are production interruptions\n◼ 2: The machines are old, outdated but there are no production interruptions\n◼ 3: The machines are renovated, all in good condition but not new\n◼ 4: The company introduced new technology to certain production lines\n◼ 5: All machines, tools, equipment and production systems are new and up-to-date' },
    ]}]},
    { name: 'Market Performance', order: 2, weight: 1.0, sections: [{ name: 'Market Readiness', order: 1, weight: 1.0, questions: [
      { number: '2.1',  order: 1,  questionText: 'How many export markets does the company cover?', helpText: '◼ 1: No export experience\n◼ 2: 1-2 trials to export based on requests to a single market\n◼ 3: 1 export market\n◼ 4: 2-3 export markets\n◼ 5: More than 3 markets covering different regions' },
      { number: '2.2',  order: 2,  questionText: 'Which export region/regions does the company cover?', helpText: '◼ 1: No export experience\n◼ 2: Exports to border countries\n◼ 3: Exports to border countries and the MENA region\n◼ 4: Exports to multiple developed regions/markets with free trade agreements\n◼ 5: Exports to multiple developed regions/markets with/without free trade agreements' },
      { number: '2.3',  order: 3,  questionText: 'To which extent does the company have good knowledge about the target markets?', helpText: '◼ 1: No information about target markets\n◼ 2: Limited/basic information\n◼ 3: General information based on secondary market research\n◼ 4: Secondary research supported by visits to target markets\n◼ 5: Full knowledge of export markets including up-to-date information and existing partners' },
      { number: '2.4',  order: 4,  questionText: 'To which extent is the market entry strategy effective and based on market research?', helpText: '◼ 1: No export market strategy in place\n◼ 2: There is an initial market research for the potential markets\n◼ 3: There is a specific-market export strategy without budget\n◼ 4: There is a specific-market export strategy with general budget\n◼ 5: There is a specific-market export strategy with detailed budget' },
      { number: '2.5',  order: 5,  questionText: 'To which extent does the company have the capacity to deliver on time?', helpText: '◼ 1: The company does not have any recording system\n◼ 2: There are many incidents of delays in the last three years\n◼ 3: The company has a few number of incidents in the last three years\n◼ 4: The company has a system and no delay incident has been recorded\n◼ 5: The company has an integrated and automated system and no delay incident has been recorded' },
      { number: '2.6',  order: 6,  questionText: 'To which extent does the company have solid relations with foreign partners/distributors/agency contracts?', helpText: '◼ 1: No partners/distributors/agency contacts\n◼ 2: There is a limited relation but no contract in place\n◼ 3: There is a relation and contacts in all target markets plus international contracts\n◼ 4: There is a strong and long relation in all target markets plus partnership agreements in some markets\n◼ 5: There are partnership agreements in all target markets' },
      { number: '2.7',  order: 7,  questionText: 'To which extent are the export promotion activities effective and efficient?', helpText: '◼ 1: No promotion activities have been conducted\n◼ 2: There are a handful of visits to the target markets\n◼ 3: The company has been participating in many export promotion activities\n◼ 4: The company has an annual export promotional plan and budget\n◼ 5: The company has a presence/representative in the target market plus annual plan and budget' },
      { number: '2.8',  order: 8,  questionText: 'To which extent does the company have quality export promotion materials?', helpText: '◼ 1: No promotion materials are available\n◼ 2: There are some general and basic promotional materials that require updating\n◼ 3: The company has the main promotional materials including website in English\n◼ 4: The company has a content management system for digital and printed promotional materials\n◼ 5: The company has an up-to-date content management system for each product/target market in all languages' },
      { number: '2.9',  order: 9,  questionText: 'To which extent does the company have appropriate knowledge in shipping its product overseas?', helpText: '◼ 1: There is no experience in shipping and relevant documentation\n◼ 2: Some knowledge exists but no practical experience\n◼ 3: The company has experience and knowledge but limited to local shipping agencies\n◼ 4: The company has experience and strong relations with shipping companies with limited negotiating power\n◼ 5: The company has strong relations with many shipping companies with strong negotiating power' },
      { number: '2.10', order: 10, questionText: 'To which extent is the company aware of commercial international contracts, international trade laws, IP, and jurisdictions?', helpText: '◼ 1: The company is not aware of commercial international contracts and trade laws\n◼ 2: The company is aware but no international contract has been signed yet\n◼ 3: The company is using the same international contract template with all partners\n◼ 4: The company has an international legal advisor in the target market\n◼ 5: The company has an international legal advisor and access to international arbitrators and mediators' },
      { number: '2.11', order: 11, questionText: 'To which extent does the company have a clear approach and methodology to identify new buyers?', helpText: '◼ 1: There is no experience or any clear approach to reach the market\n◼ 2: The company knowledge is limited to participating in trade fairs\n◼ 3: The company is using different approaches to reach potential buyers but there is no system\n◼ 4: The company uses several methods to identify and evaluate each approach\n◼ 5: The company has an automated analytical system (CRM) to identify and evaluate each approach' },
    ]}]},
    { name: 'Management & Organizational Performance', order: 3, weight: 1.0, sections: [{ name: 'Management Readiness', order: 1, weight: 1.0, questions: [
      { number: '3.1',  order: 1,  questionText: 'To which extent does the top management have the commitment and support towards exports?', helpText: 'Consider the following:\n◼ Export department in place with qualified people hired\n◼ Active export planning\n◼ Experience of the management in export\n◼ Allocated budget to invest in export' },
      { number: '3.2',  order: 2,  questionText: 'Is there an export unit with qualified staff?', helpText: '◼ 1: No export unit\n◼ 2: Assigned staff but no unit\n◼ 3: Unit and staff but no clear mandate/structure\n◼ 4: Unit with assigned staff and clear org structure\n◼ 5: Active unit with qualified staff, allocated budget, clear functions and structure' },
      { number: '3.3',  order: 3,  questionText: 'Does the company have a valid export business plan in place?', helpText: '◼ 1: No export plan\n◼ 2: Export plan but not documented\n◼ 3: Documented export plan but partially implemented\n◼ 4: General export plan with budget\n◼ 5: Market-specific export plan with budget' },
      { number: '3.4',  order: 4,  questionText: 'To which extent does the company have an effective HR system?', helpText: '◼ 1: No HR system\n◼ 2: Primitive org structure\n◼ 3: Dedicated HR person, org structure and procedures but not automated\n◼ 4: Established HR unit, org structure and procedures\n◼ 5: Established HR unit with automated systems and procedures' },
      { number: '3.5',  order: 5,  questionText: 'To which extent does the company have effective and efficient IT infrastructure?', helpText: '◼ 1: No IT infrastructure\n◼ 2: Limited IT infrastructure with basic use such as emails\n◼ 3: IT infrastructure with IT support\n◼ 4: IT infrastructure with ERP system but not integrated\n◼ 5: IT infrastructure with fully integrated ERP system' },
      { number: '3.6',  order: 6,  questionText: 'To which extent does the company have an effective and automated supply chain management?', helpText: '◼ 1: No supply chain management system\n◼ 2: Basic supply chain management system with manual input\n◼ 3: Internal automated supply chain management system\n◼ 4: A fully integrated supply chain system with suppliers\n◼ 5: A fully automated and integrated supply chain system with suppliers and customers including tracking capability' },
      { number: '3.7',  order: 7,  questionText: 'Does the company have an adequate work environment?', helpText: 'Consider the following:\n◼ OHSA standard certification\n◼ Medical and accident insurance system\n◼ An implemented safety system in place\n◼ Number of incidents/accidents\n◼ Official inspections and observation of working conditions' },
      { number: '3.8',  order: 8,  questionText: 'Does the company have a quality management system?', helpText: '◼ 1: No quality system in place\n◼ 2: The company has a quality system but not implemented\n◼ 3: The company has a complete quality system\n◼ 4: The company has a certified quality system such as ISO 9001\n◼ 5: The company has a complete implemented quality system and many certifications' },
      { number: '3.9',  order: 9,  questionText: 'To which extent does the company have effective customer service?', helpText: '◼ 1: No evidence that the company provides any kind of customer service\n◼ 2: Evidence that the company provides customer service but not as a system\n◼ 3: There is a customer service manual, SOPs, customer complaint log, return policy in place\n◼ 4: The company has a CRM system but not fully activated\n◼ 5: The company has an automated and integrated CRM system in place' },
      { number: '3.10', order: 10, questionText: 'To which extent does the company have negotiation power with suppliers?', helpText: 'Consider the following:\n◼ The number of alternative suppliers\n◼ The location of suppliers\n◼ The price of raw materials\n◼ Payment methods\n◼ Delivery time' },
      { number: '3.11', order: 11, questionText: 'To which extent does the company have a digitization strategy for export?', helpText: '◼ 1: There is no digitization system in place\n◼ 2: There are some digital tools used but limited to basic tools such as website and emails\n◼ 3: The company has been using many digital tools but there is no strategy\n◼ 4: The company has a digital transformation strategy and budget in place but not implemented yet\n◼ 5: The company has installed an integrated system of digital solutions based on a digitization strategy' },
    ]}]},
    { name: 'Financial Performance', order: 4, weight: 1.0, sections: [{ name: 'Financial Readiness', order: 1, weight: 1.0, questions: [
      { number: '4.1', order: 1, questionText: 'To which extent does the company use a competitive pricing strategy?', helpText: '◼ 1: No costing/pricing system in place\n◼ 2: The products prices are above the local/target market prices\n◼ 3: There is no competitive pricing but the customer price is similar to rivals\n◼ 4: The products prices are below the competitors prices\n◼ 5: There are competitive prices and the product can easily compete in the local/target market' },
      { number: '4.2', order: 2, questionText: 'To which extent does the company have knowledge and experience of export payment methods such as letters of credit?', helpText: '◼ 1: No experience and knowledge in export payment methods\n◼ 2: There is limited knowledge but no practical experience\n◼ 3: The company has knowledge and practical experience in 1 or 2 payment methods only\n◼ 4: The company has full knowledge and practical experience using multiple payment methods\n◼ 5: The company has full knowledge, practical experience, and access to local and international banks' },
      { number: '4.3', order: 3, questionText: 'To which extent does the company use financial planning?', helpText: '◼ 1: No financial system in place\n◼ 2: Primitive financial system book-keeping\n◼ 3: Standard financial system with financial statements and cash flow but no financial budget\n◼ 4: A full financial planning and budget\n◼ 5: A full automated financial system, planning and budget for each target market/product' },
      { number: '4.4', order: 4, questionText: 'To which extent does the company have sufficient financial resources to finance its export activities?', helpText: '◼ 1: Insolvency state\n◼ 2: Limited budget and cash flow problems\n◼ 3: Has a budget and access to finance via overdraft\n◼ 4: Solvency state and good cash flow situation\n◼ 5: The company has an excellent financial situation including overdraft, grants, surplus cash flow, loans' },
      { number: '4.5', order: 5, questionText: 'Has the company increased its overall sales in the past 3 years?', helpText: '◼ 1: Decrease in sales\n◼ 2: No change\n◼ 3: Increase in sales 10% to 30%\n◼ 4: Increase in sales 30% to 50%\n◼ 5: Increase in sales above 50%' },
      { number: '4.6', order: 6, questionText: 'Has the company increased its overall profit in the past 3 years?', helpText: '◼ 1: Decrease in profit\n◼ 2: No change\n◼ 3: Increase in profit 10% to 30%\n◼ 4: Increase in profit 30% to 50%\n◼ 5: Increase in profit above 50%' },
    ]}]},
  ]

  for (const pillarData of pillarsData) {
    const pillar = await prisma.pillar.upsert({ where: { id: `pillar-${pillarData.order}` }, update: {}, create: { id: `pillar-${pillarData.order}`, name: pillarData.name, order: pillarData.order, weight: pillarData.weight } })
    for (const sectionData of pillarData.sections) {
      const section = await prisma.section.upsert({ where: { id: `section-${pillarData.order}-${sectionData.order}` }, update: {}, create: { id: `section-${pillarData.order}-${sectionData.order}`, pillarId: pillar.id, name: sectionData.name, order: sectionData.order, weight: sectionData.weight } })
      for (const qData of sectionData.questions) {
        await prisma.question.upsert({ where: { id: `q-${qData.number}` }, update: {}, create: { id: `q-${qData.number}`, sectionId: section.id, number: qData.number, questionText: qData.questionText, helpText: qData.helpText, order: qData.order } })
      }
    }
  }
  console.log('✅ Core questions seeded (37 questions across 4 pillars)')

  // Sector-specific questions
  const sectorQuestions = [
    // FOOD & AGRICULTURE
    { id: 'sq-food-1', number: 'F1', order: 1, sector: 'Food & Agriculture', sectionId: 'section-1-1', questionText: 'Does the company have a HACCP (Hazard Analysis and Critical Control Points) plan implemented and documented?', helpText: '◼ 1: No food safety system in place\n◼ 2: Basic food safety practices but no formal HACCP plan\n◼ 3: HACCP plan documented but not fully implemented\n◼ 4: HACCP plan fully implemented and regularly reviewed\n◼ 5: HACCP certified with third-party audit and continuous improvement system\n\nNote: HACCP is mandatory for exporting food to EU, US, and GCC markets.' },
    { id: 'sq-food-2', number: 'F2', order: 2, sector: 'Food & Agriculture', sectionId: 'section-1-1', questionText: 'To which extent does the company meet food labeling requirements for target export markets (ingredients, allergens, nutritional info, expiry date, country of origin)?', helpText: '◼ 1: Labels only in Arabic, no nutritional information\n◼ 2: Labels in Arabic and English but missing required information\n◼ 3: Labels meet local Jordan standards but not target market requirements\n◼ 4: Labels meet requirements for 1-2 target markets\n◼ 5: Labels fully customized per target market requirements (EU, US, GCC separately)' },
    { id: 'sq-food-3', number: 'F3', order: 3, sector: 'Food & Agriculture', sectionId: 'section-3-1', questionText: 'Does the company have food safety certifications recognized in target export markets (e.g., ISO 22000, BRC, IFS, SQF, Halal)?', helpText: '◼ 1: No food safety certifications\n◼ 2: Only local Jordan Food and Drug Administration (JFDA) approval\n◼ 3: ISO 22000 or equivalent national certification\n◼ 4: One internationally recognized certification such as BRC, IFS, or Halal\n◼ 5: Multiple internationally recognized certifications covering major target markets' },
    { id: 'sq-food-4', number: 'F4', order: 4, sector: 'Food & Agriculture', sectionId: 'section-3-1', questionText: 'Does the company have a traceability system to track products from raw material sourcing to final delivery?', helpText: '◼ 1: No traceability system in place\n◼ 2: Manual paper-based records only\n◼ 3: Basic digital records for some stages of production\n◼ 4: Full traceability system covering all production stages\n◼ 5: Fully automated traceability system integrated with suppliers and distributors' },
    { id: 'sq-food-5', number: 'F5', order: 5, sector: 'Food & Agriculture', sectionId: 'section-1-1', questionText: 'To which extent does the company manage shelf life, cold chain, and storage requirements suitable for international shipping?', helpText: '◼ 1: No cold chain management or shelf life planning for export\n◼ 2: Basic storage facilities but not suited for long-distance shipping\n◼ 3: Adequate storage and shelf life planning for regional export GCC/MENA\n◼ 4: Cold chain management suitable for EU or US export timelines\n◼ 5: Full cold chain management with monitoring systems suitable for all target markets' },
    // GARMENT & LEATHER
    { id: 'sq-garment-1', number: 'G1', order: 1, sector: 'Garment & Leather', sectionId: 'section-1-1', questionText: 'Does the company comply with textile fiber composition labeling requirements for target export markets?', helpText: '◼ 1: No fiber composition labeling on products\n◼ 2: Basic labeling in Arabic only\n◼ 3: Fiber composition labeled in English but not meeting specific market requirements\n◼ 4: Labeling meets requirements for 1-2 target markets\n◼ 5: Full compliance with fiber composition labeling for all target markets' },
    { id: 'sq-garment-2', number: 'G2', order: 2, sector: 'Garment & Leather', sectionId: 'section-3-1', questionText: 'Does the company have controls on restricted chemical substances used in production (e.g., azo dyes, formaldehyde, heavy metals) as required by REACH or equivalent standards?', helpText: '◼ 1: No awareness of chemical restrictions in garment/leather production\n◼ 2: Aware of restrictions but no testing or controls in place\n◼ 3: Basic supplier declarations on chemicals used\n◼ 4: Regular testing of products for restricted substances with documented results\n◼ 5: Full chemical management system with supplier controls and third-party testing such as OEKO-TEX' },
    { id: 'sq-garment-3', number: 'G3', order: 3, sector: 'Garment & Leather', sectionId: 'section-1-1', questionText: 'For leather products: Can the company demonstrate deforestation-free and legal sourcing of cattle-derived leather as required for EU market access (EUDR)?', helpText: '◼ 1: No documentation on leather sourcing origin\n◼ 2: Basic supplier invoices but no traceability to origin\n◼ 3: Supplier declarations of legal sourcing available\n◼ 4: Documented supply chain with evidence of legal sourcing\n◼ 5: Full traceability system with deforestation-free evidence ready for EUDR compliance applicable from Dec 2026\n\nNote: Skip this question if the company does not use cattle-derived leather.' },
    { id: 'sq-garment-4', number: 'G4', order: 4, sector: 'Garment & Leather', sectionId: 'section-2-1', questionText: 'Does the company have social compliance certifications or audits (e.g., SA8000, WRAP, BSCI) required by international buyers?', helpText: '◼ 1: No social compliance audits conducted\n◼ 2: Basic internal code of conduct but no external audit\n◼ 3: Self-assessment completed against major social standards\n◼ 4: Third-party social compliance audit completed such as BSCI audit\n◼ 5: Certified to SA8000 or WRAP or equivalent with regular renewal' },
    { id: 'sq-garment-5', number: 'G5', order: 5, sector: 'Garment & Leather', sectionId: 'section-1-1', questionText: 'Does the company have the capability to meet international buyer requirements for product specifications, samples, and technical packages (tech packs)?', helpText: '◼ 1: No experience producing samples or tech packs for international buyers\n◼ 2: Can produce basic samples but no formal tech pack capability\n◼ 3: Can produce samples and basic technical specifications on request\n◼ 4: Has a standard process for producing tech packs and samples for international buyers\n◼ 5: Fully capable with dedicated design/technical team producing professional tech packs and samples' },
    // ENGINEERING & ELECTRICAL
    { id: 'sq-eng-1', number: 'E1', order: 1, sector: 'Engineering & Electrical', sectionId: 'section-1-1', questionText: 'Does the company have CE marking or equivalent conformity assessment for its electrical/electronic products for target export markets?', helpText: '◼ 1: No conformity marking or assessment conducted\n◼ 2: Aware of CE marking requirements but process not started\n◼ 3: CE marking process initiated with technical documentation being prepared\n◼ 4: CE marking achieved for some products\n◼ 5: Full CE marking with technical file, EU Declaration of Conformity, and traceability for all exported products\n\nNote: CE marking is mandatory for electrical products entering the EU market.' },
    { id: 'sq-eng-2', number: 'E2', order: 2, sector: 'Engineering & Electrical', sectionId: 'section-1-1', questionText: 'Does the company comply with RoHS (Restriction of Hazardous Substances) requirements by controlling restricted substances such as lead, mercury, and cadmium in its products?', helpText: '◼ 1: No awareness of RoHS requirements\n◼ 2: Aware of RoHS but no substance testing or supplier controls\n◼ 3: Supplier declarations collected but not verified\n◼ 4: Regular testing and documented supplier compliance with RoHS\n◼ 5: Full RoHS compliance program with supplier controls, testing, and technical documentation' },
    { id: 'sq-eng-3', number: 'E3', order: 3, sector: 'Engineering & Electrical', sectionId: 'section-3-1', questionText: 'Does the company have electromagnetic compatibility (EMC) testing and compliance documentation for its products?', helpText: '◼ 1: No EMC testing conducted\n◼ 2: Aware of EMC requirements but no testing done\n◼ 3: EMC testing conducted but documentation not complete\n◼ 4: EMC testing and documentation completed for main products\n◼ 5: Full EMC compliance with accredited laboratory test reports and EU Declaration of Conformity' },
    { id: 'sq-eng-4', number: 'E4', order: 4, sector: 'Engineering & Electrical', sectionId: 'section-3-1', questionText: 'Does the company maintain technical documentation and after-sales support capabilities required by international buyers?', helpText: '◼ 1: No technical documentation or after-sales support\n◼ 2: Basic product manuals available in Arabic only\n◼ 3: Technical documentation available in English\n◼ 4: Full technical documentation plus remote after-sales support capability\n◼ 5: Complete technical documentation, warranty program, and local after-sales support in target markets' },
    { id: 'sq-eng-5', number: 'E5', order: 5, sector: 'Engineering & Electrical', sectionId: 'section-4-1', questionText: 'Has the company budgeted for the cost of conformity assessment, testing, and certification required for target export markets?', helpText: '◼ 1: No budget allocated for certifications or testing\n◼ 2: Aware of certification costs but no budget planned\n◼ 3: Basic budget allocated for 1-2 required certifications\n◼ 4: Comprehensive budget for all required certifications in target markets\n◼ 5: Dedicated compliance budget with multi-year planning for certification renewal and new market entry' },
    // CHEMICAL & COSMETICS
    { id: 'sq-chem-1', number: 'C1', order: 1, sector: 'Chemical & Cosmetics', sectionId: 'section-1-1', questionText: 'For cosmetics: Does the company have a designated Responsible Person and a Product Information File (PIF) for each cosmetic product as required for EU market access?', helpText: '◼ 1: No awareness of EU cosmetics regulation requirements\n◼ 2: Aware of requirements but no Responsible Person designated\n◼ 3: Responsible Person designated but Product Information File incomplete\n◼ 4: Responsible Person and PIF in place for main products\n◼ 5: Full EU cosmetics compliance including Responsible Person, complete PIF, safety assessment, and CPNP notification' },
    { id: 'sq-chem-2', number: 'C2', order: 2, sector: 'Chemical & Cosmetics', sectionId: 'section-1-1', questionText: 'Does the company have Safety Data Sheets (SDS) prepared according to GHS/CLP standards for all chemical products?', helpText: '◼ 1: No Safety Data Sheets available\n◼ 2: Basic SDS available but not following GHS format\n◼ 3: GHS-compliant SDS available in Arabic only\n◼ 4: GHS-compliant SDS available in English and Arabic\n◼ 5: GHS-compliant SDS available in all required languages for target markets and regularly updated' },
    { id: 'sq-chem-3', number: 'C3', order: 3, sector: 'Chemical & Cosmetics', sectionId: 'section-1-1', questionText: 'Does the company comply with hazard classification and labeling requirements (GHS/CLP) for its chemical products in target export markets?', helpText: '◼ 1: No hazard classification or GHS labeling on products\n◼ 2: Basic hazard warnings but not following GHS pictogram system\n◼ 3: GHS labeling applied but not fully compliant with target market requirements\n◼ 4: GHS/CLP compliant labeling for main target markets\n◼ 5: Full GHS/CLP compliance for all products across all target markets with regular review' },
    { id: 'sq-chem-4', number: 'C4', order: 4, sector: 'Chemical & Cosmetics', sectionId: 'section-3-1', questionText: 'Does the company have REACH compliance documentation for chemical substances and mixtures exported to the EU market?', helpText: '◼ 1: No awareness of REACH requirements\n◼ 2: Aware of REACH but no compliance steps taken\n◼ 3: Basic supplier declarations on substance compliance\n◼ 4: REACH compliance documentation prepared for main substances\n◼ 5: Full REACH compliance program with substance registration, SVHC tracking, and supply chain communication' },
    { id: 'sq-chem-5', number: 'C5', order: 5, sector: 'Chemical & Cosmetics', sectionId: 'section-3-1', questionText: 'Does the company have Good Manufacturing Practice (GMP) certification for cosmetics or chemicals production?', helpText: '◼ 1: No GMP system in place\n◼ 2: Basic hygiene and quality practices but not documented as GMP\n◼ 3: GMP practices implemented but not certified\n◼ 4: ISO 22716 cosmetics GMP or equivalent certification\n◼ 5: Full GMP certification with regular third-party audits and continuous improvement' },
    // CONSTRUCTION
    { id: 'sq-const-1', number: 'CO1', order: 1, sector: 'Construction', sectionId: 'section-1-1', questionText: 'Does the company have CE marking and a Declaration of Performance (DoP) for construction products exported to the EU under the Construction Products Regulation (CPR)?', helpText: '◼ 1: No awareness of CPR requirements\n◼ 2: Aware of CPR but no DoP or CE marking process started\n◼ 3: DoP process initiated with relevant harmonized standards identified\n◼ 4: DoP and CE marking achieved for some products\n◼ 5: Full CE marking and DoP for all products exported to EU with factory production control in place' },
    { id: 'sq-const-2', number: 'CO2', order: 2, sector: 'Construction', sectionId: 'section-3-1', questionText: 'Does the company have Factory Production Control (FPC) system and relevant test reports to support conformity assessment for construction products?', helpText: '◼ 1: No FPC system or product testing\n◼ 2: Basic quality checks but no formal FPC system\n◼ 3: FPC system partially implemented with some test reports\n◼ 4: FPC system fully implemented with test reports from accredited laboratories\n◼ 5: Full FPC with notified body involvement and regular performance testing' },
    { id: 'sq-const-3', number: 'CO3', order: 3, sector: 'Construction', sectionId: 'section-1-1', questionText: 'Does the company have performance testing data (e.g., structural strength, fire resistance, thermal performance) from accredited laboratories for its construction products?', helpText: '◼ 1: No performance testing conducted\n◼ 2: Basic internal testing only with no accredited lab involvement\n◼ 3: Some products tested by accredited laboratories\n◼ 4: All main exported products tested by accredited laboratories with documented results\n◼ 5: Comprehensive testing program covering all essential characteristics required by target market standards' },
    { id: 'sq-const-4', number: 'CO4', order: 4, sector: 'Construction', sectionId: 'section-2-1', questionText: 'Does the company have experience with international project specifications and tendering processes in target export markets?', helpText: '◼ 1: No experience with international project specifications or tenders\n◼ 2: Limited knowledge of international tendering processes\n◼ 3: Has responded to international tenders but no successful contracts yet\n◼ 4: Has won 1-2 international contracts in target markets\n◼ 5: Strong track record of winning international tenders with dedicated business development for export projects' },
    { id: 'sq-const-5', number: 'CO5', order: 5, sector: 'Construction', sectionId: 'section-4-1', questionText: 'Has the company planned financially for the cost of certifications, testing, and compliance required for construction product export?', helpText: '◼ 1: No budget for certification or compliance costs\n◼ 2: Aware of costs but no financial planning\n◼ 3: Basic budget allocated for 1-2 key certifications\n◼ 4: Comprehensive compliance budget covering all major target market requirements\n◼ 5: Multi-year compliance budget with contingency planning for new market entry and certification renewal' },
    // WOOD & FURNITURE
    { id: 'sq-wood-1', number: 'W1', order: 1, sector: 'Wood & Furniture', sectionId: 'section-1-1', questionText: 'Does the company use ISPM 15-compliant wood packaging materials (heat treated or fumigated) for international shipments?', helpText: '◼ 1: No awareness of ISPM 15 wood packaging requirements\n◼ 2: Aware of requirements but not compliant\n◼ 3: Using compliant wood packaging for some shipments\n◼ 4: All international shipments use ISPM 15-compliant wood packaging\n◼ 5: Full compliance with ISPM 15 with documentation, supplier controls, and regular verification\n\nNote: ISPM 15 is mandatory for all wood packaging materials used in international trade.' },
    { id: 'sq-wood-2', number: 'W2', order: 2, sector: 'Wood & Furniture', sectionId: 'section-1-1', questionText: 'Can the company demonstrate legal and deforestation-free timber sourcing as required by the EU Deforestation Regulation (EUDR)?', helpText: '◼ 1: No documentation on timber sourcing origin or legality\n◼ 2: Basic supplier invoices but no timber origin traceability\n◼ 3: Supplier declarations of legal timber sourcing available\n◼ 4: Documented supply chain with geographic coordinates of timber origin\n◼ 5: Full due diligence system with deforestation-free evidence ready for EUDR compliance\n\nNote: EUDR applies from December 30, 2026 for most operators.' },
    { id: 'sq-wood-3', number: 'W3', order: 3, sector: 'Wood & Furniture', sectionId: 'section-1-1', questionText: 'Does the company control formaldehyde emissions from composite wood products (e.g., MDF, plywood, particleboard) to meet target market standards?', helpText: '◼ 1: No awareness of formaldehyde emission standards\n◼ 2: Aware of requirements but no testing or controls\n◼ 3: Using compliant materials but without formal testing documentation\n◼ 4: Regular formaldehyde emission testing with documented results\n◼ 5: Full compliance program with certified materials, regular testing, and market-specific labeling' },
    { id: 'sq-wood-4', number: 'W4', order: 4, sector: 'Wood & Furniture', sectionId: 'section-3-1', questionText: 'Does the company have sustainability certifications for its timber sources (e.g., FSC, PEFC)?', helpText: '◼ 1: No sustainability certifications for timber\n◼ 2: Aware of FSC/PEFC but no certification pursued\n◼ 3: Using some certified timber but company itself not certified\n◼ 4: Company has FSC or PEFC Chain of Custody certification for some products\n◼ 5: Full FSC or PEFC Chain of Custody certification for all timber-based products' },
    { id: 'sq-wood-5', number: 'W5', order: 5, sector: 'Wood & Furniture', sectionId: 'section-1-1', questionText: 'Do the furniture products meet the indoor air quality and safety standards required in target export markets (e.g., low VOC emissions, flammability standards)?', helpText: '◼ 1: No testing for indoor air quality or flammability standards\n◼ 2: Aware of requirements but no testing conducted\n◼ 3: Basic testing conducted but not market-specific\n◼ 4: Products tested and compliant with standards in 1-2 target markets\n◼ 5: Full compliance with indoor air quality and safety standards for all target markets with regular testing' },
    // PLASTIC & RUBBER
    { id: 'sq-plastic-1', number: 'P1', order: 1, sector: 'Plastic & Rubber', sectionId: 'section-1-1', questionText: 'For food-contact plastic products: Does the company comply with food contact material regulations in target export markets (e.g., EU Regulation 10/2011, FDA requirements)?', helpText: '◼ 1: No awareness of food contact material regulations\n◼ 2: Aware of requirements but no compliance measures taken\n◼ 3: Basic compliance measures taken but documentation incomplete\n◼ 4: Compliance with food contact regulations documented for main products\n◼ 5: Full compliance with food contact regulations including migration testing, declarations of compliance, and GMP\n\nNote: Skip if products do not contact food.' },
    { id: 'sq-plastic-2', number: 'P2', order: 2, sector: 'Plastic & Rubber', sectionId: 'section-1-1', questionText: 'Does the company comply with packaging sustainability requirements including recycled content, recyclability, and single-use plastic restrictions in target markets (EU PPWR)?', helpText: '◼ 1: No awareness of packaging sustainability regulations\n◼ 2: Aware of requirements but no compliance measures\n◼ 3: Some products redesigned for recyclability but no formal compliance program\n◼ 4: Compliance with packaging sustainability requirements for 1-2 key markets\n◼ 5: Full compliance program covering recycled content, recyclability design, and single-use restrictions\n\nNote: EU PPWR applies from August 2026.' },
    { id: 'sq-plastic-3', number: 'P3', order: 3, sector: 'Plastic & Rubber', sectionId: 'section-1-1', questionText: 'For rubber products: Can the company demonstrate deforestation-free and legal sourcing of natural rubber as required for EU market access (EUDR)?', helpText: '◼ 1: No documentation on rubber sourcing origin\n◼ 2: Basic supplier invoices but no origin traceability\n◼ 3: Supplier declarations of legal sourcing available\n◼ 4: Documented supply chain with evidence of legal and deforestation-free sourcing\n◼ 5: Full due diligence system ready for EUDR compliance\n\nNote: Skip if the company does not use natural rubber. EUDR applies from December 2026.' },
    { id: 'sq-plastic-4', number: 'P4', order: 4, sector: 'Plastic & Rubber', sectionId: 'section-1-1', questionText: 'Does the company control restricted substances in plastic and rubber products (e.g., phthalates, BPA, heavy metals, PAHs) as required by REACH or similar regulations?', helpText: '◼ 1: No awareness of restricted substances in plastics/rubber\n◼ 2: Aware of restrictions but no testing or controls\n◼ 3: Basic supplier declarations on restricted substances\n◼ 4: Regular chemical testing for restricted substances with documented results\n◼ 5: Full restricted substances management program with supplier controls and accredited laboratory testing' },
    { id: 'sq-plastic-5', number: 'P5', order: 5, sector: 'Plastic & Rubber', sectionId: 'section-3-1', questionText: 'Does the company have Good Manufacturing Practice (GMP) for packaging production as required when supplying to regulated industries (food, pharma, cosmetics)?', helpText: '◼ 1: No GMP system for packaging production\n◼ 2: Basic hygiene practices but not documented as GMP\n◼ 3: GMP practices implemented but not formally certified\n◼ 4: GMP certification achieved for packaging used in regulated industries\n◼ 5: Full GMP with regular third-party audits and continuous improvement program' },
    // MEDICAL SUPPLIES
    { id: 'sq-med-1', number: 'M1', order: 1, sector: 'Medical Supplies', sectionId: 'section-3-1', questionText: 'Does the company have a Quality Management System (QMS) certified to ISO 13485 for medical devices?', helpText: '◼ 1: No QMS specific to medical devices\n◼ 2: General ISO 9001 certification only\n◼ 3: ISO 13485 implementation started but not certified\n◼ 4: ISO 13485 certified\n◼ 5: ISO 13485 certified with strong post-market surveillance and continuous improvement\n\nNote: ISO 13485 is the baseline requirement for medical device export to EU, US, and most markets.' },
    { id: 'sq-med-2', number: 'M2', order: 2, sector: 'Medical Supplies', sectionId: 'section-1-1', questionText: 'Does the company have technical documentation and regulatory pathway readiness for target export markets (EU MDR, US FDA, or GCC requirements)?', helpText: '◼ 1: No regulatory pathway identified for export markets\n◼ 2: Regulatory pathway identified but no technical documentation prepared\n◼ 3: Technical documentation partially prepared for 1 target market\n◼ 4: Technical documentation complete and regulatory submission in process for main target market\n◼ 5: Regulatory approval achieved in at least 1 major market (EU, US, or GCC) with others in process' },
    { id: 'sq-med-3', number: 'M3', order: 3, sector: 'Medical Supplies', sectionId: 'section-3-1', questionText: 'Does the company have a Unique Device Identification (UDI) system and is it prepared for EUDAMED registration for EU market access?', helpText: '◼ 1: No awareness of UDI or EUDAMED requirements\n◼ 2: Aware of requirements but no implementation started\n◼ 3: UDI system being implemented\n◼ 4: UDI implemented and EUDAMED registration in process\n◼ 5: Full UDI compliance and EUDAMED registration complete\n\nNote: EUDAMED key modules become mandatory from May 28, 2026.' },
    { id: 'sq-med-4', number: 'M4', order: 4, sector: 'Medical Supplies', sectionId: 'section-3-1', questionText: 'Does the company have a post-market surveillance (PMS) and vigilance system for medical devices as required by international regulations?', helpText: '◼ 1: No post-market surveillance system\n◼ 2: Basic complaint handling but no formal PMS system\n◼ 3: PMS system documented but not fully implemented\n◼ 4: Full PMS system implemented with periodic safety update reports\n◼ 5: Comprehensive PMS with proactive data collection, trend analysis, and regulatory reporting' },
    { id: 'sq-med-5', number: 'M5', order: 5, sector: 'Medical Supplies', sectionId: 'section-1-1', questionText: 'Does the company have sterilization validation or biocompatibility testing for medical devices that contact patients?', helpText: '◼ 1: No sterilization validation or biocompatibility testing\n◼ 2: Basic sterilization process in place but not validated\n◼ 3: Sterilization validation partially completed\n◼ 4: Sterilization validation and basic biocompatibility testing complete per ISO 11135/10993\n◼ 5: Full validation and biocompatibility program with accredited laboratory testing and regular revalidation\n\nNote: Skip if products do not contact patients or require sterilization.' },
    // MINING
    { id: 'sq-mining-1', number: 'MI1', order: 1, sector: 'Mining', sectionId: 'section-3-1', questionText: 'Does the company have an environmental management system (ISO 14001) or equivalent to demonstrate responsible mining practices to international buyers?', helpText: '◼ 1: No environmental management system\n◼ 2: Basic environmental practices but not formally documented\n◼ 3: Environmental management system implemented but not certified\n◼ 4: ISO 14001 certified\n◼ 5: ISO 14001 certified with regular third-party audits and public environmental reporting' },
    { id: 'sq-mining-2', number: 'MI2', order: 2, sector: 'Mining', sectionId: 'section-3-1', questionText: 'Does the company have an occupational health and safety management system (ISO 45001) as required by international buyers in mining supply chains?', helpText: '◼ 1: No formal OH&S management system\n◼ 2: Basic safety practices but not formally documented\n◼ 3: OH&S system implemented but not certified\n◼ 4: ISO 45001 certified\n◼ 5: ISO 45001 certified with strong safety culture, regular audits, and zero-incident targets' },
    { id: 'sq-mining-3', number: 'MI3', order: 3, sector: 'Mining', sectionId: 'section-1-1', questionText: 'For companies dealing with tin, tantalum, tungsten, or gold (3TG): Does the company have a conflict minerals due diligence program compliant with the EU Conflict Minerals Regulation and OECD 5-step model?', helpText: '◼ 1: No awareness of conflict minerals due diligence requirements\n◼ 2: Aware of requirements but no due diligence program\n◼ 3: Basic supply chain mapping conducted\n◼ 4: OECD 5-step due diligence implemented with supplier assessments\n◼ 5: Full conflict minerals compliance program with third-party audit and public reporting\n\nNote: Skip if company does not deal with 3TG minerals.' },
    { id: 'sq-mining-4', number: 'MI4', order: 4, sector: 'Mining', sectionId: 'section-1-1', questionText: 'Does the company have product quality certifications and laboratory analysis for mineral products meeting international trading standards?', helpText: '◼ 1: No independent laboratory analysis or quality certificates\n◼ 2: Basic internal quality checks only\n◼ 3: Independent laboratory analysis for some products\n◼ 4: Regular independent laboratory analysis with internationally recognized certificates of analysis\n◼ 5: Comprehensive quality certification program with multiple accredited laboratories' },
    { id: 'sq-mining-5', number: 'MI5', order: 5, sector: 'Mining', sectionId: 'section-2-1', questionText: 'Does the company have experience with international commodity trading contracts, pricing mechanisms (e.g., LME-linked pricing), and international shipping of bulk minerals?', helpText: '◼ 1: No experience with international commodity trading contracts\n◼ 2: Basic knowledge of international trading but no practical experience\n◼ 3: Some experience with international contracts but limited to simple transactions\n◼ 4: Good experience with international commodity contracts and multiple pricing mechanisms\n◼ 5: Strong expertise in international commodity trading with multiple market relationships' },
    // PACKAGING & PAPER
    { id: 'sq-pack-1', number: 'PK1', order: 1, sector: 'Packaging & Paper', sectionId: 'section-1-1', questionText: 'Does the company comply with the EU Packaging and Packaging Waste Regulation (PPWR) requirements for packaging design, recycled content, and recyclability?', helpText: '◼ 1: No awareness of EU PPWR requirements\n◼ 2: Aware of requirements but no compliance measures taken\n◼ 3: Compliance assessment underway but not complete\n◼ 4: Compliance achieved for main product lines\n◼ 5: Full PPWR compliance program covering all requirements including recycled content targets and recyclability design\n\nNote: PPWR entered into force February 2025 with general application from August 2026.' },
    { id: 'sq-pack-2', number: 'PK2', order: 2, sector: 'Packaging & Paper', sectionId: 'section-1-1', questionText: 'For food-contact packaging: Does the company comply with EU Regulation 1935/2004 and GMP requirements for materials and articles intended to contact food?', helpText: '◼ 1: No awareness of food contact packaging regulations\n◼ 2: Aware of requirements but no compliance measures\n◼ 3: Basic GMP practices in place but formal compliance not documented\n◼ 4: EU 1935/2004 compliance documented for main food-contact products\n◼ 5: Full compliance with food contact regulations including migration testing, declarations of compliance, and GMP certification\n\nNote: Skip if packaging does not contact food.' },
    { id: 'sq-pack-3', number: 'PK3', order: 3, sector: 'Packaging & Paper', sectionId: 'section-1-1', questionText: 'For wood-based packaging: Can the company demonstrate deforestation-free and legal wood fiber sourcing as required by EUDR?', helpText: '◼ 1: No documentation on wood fiber sourcing\n◼ 2: Basic supplier information but no origin traceability\n◼ 3: Supplier declarations of legal sourcing available\n◼ 4: Documented supply chain with evidence of legal and responsible sourcing\n◼ 5: Full EUDR-ready due diligence system with deforestation-free evidence\n\nNote: Skip if the company uses only recycled fiber with no virgin wood inputs.' },
    { id: 'sq-pack-4', number: 'PK4', order: 4, sector: 'Packaging & Paper', sectionId: 'section-3-1', questionText: 'Does the company have sustainability certifications for its paper and packaging products (e.g., FSC, PEFC, recycled content certification)?', helpText: '◼ 1: No sustainability certifications\n◼ 2: Aware of FSC/PEFC but no certification pursued\n◼ 3: Using certified inputs but company itself not certified\n◼ 4: FSC or PEFC Chain of Custody certification for some products\n◼ 5: Full FSC or PEFC Chain of Custody certification with recycled content verification for all applicable products' },
    { id: 'sq-pack-5', number: 'PK5', order: 5, sector: 'Packaging & Paper', sectionId: 'section-1-1', questionText: 'Does the company have the capability to customize packaging specifications (size, material, print, language) to meet international buyer and market requirements?', helpText: '◼ 1: No customization capability, standard products only\n◼ 2: Limited customization such as size only\n◼ 3: Moderate customization including size, basic print, material options\n◼ 4: Full customization capability including multilingual printing and market-specific compliance labeling\n◼ 5: Advanced customization with digital printing, smart packaging features, and rapid prototyping' },
  ]

  for (const q of sectorQuestions) {
    await prisma.question.upsert({ where: { id: q.id }, update: {}, create: { id: q.id, sectionId: q.sectionId, number: q.number, questionText: q.questionText, helpText: q.helpText, order: q.order, sector: q.sector } })
  }
  console.log('✅ Sector questions seeded (50 questions across 10 sectors)')
// ─────────────────────────────────────────────────────────────────────────────
// DIGITAL TRANSFORMATION PILLAR — COMPLETE SEED ADDITION
// B2C and B2B questions are separated using the `sector` field:
//   sector = 'B2C'  → shown only for B2C companies
//   sector = 'B2B'  → shown only for B2B companies
//   sector = null   → shown for ALL companies (shared questions)
//
// HOW TO USE:
// 1. Open: server → src → prisma → seed.js
// 2. Find this line near the bottom:
//       const rules = [
//           { id: 'rule-prod-lt40', ...
// 3. Paste ALL of this code ABOVE that line
// 4. Save (Ctrl + S)
// 5. Run: node src/prisma/seed.js
// ─────────────────────────────────────────────────────────────────────────────

  // ── Pillar 5 ──────────────────────────────────────────────────
  await prisma.pillar.upsert({
    where:  { id: 'pillar-5' },
    update: {},
    create: {
      id:          'pillar-5',
      name:        'Digital Transformation & E-Commerce Readiness',
      order:       5,
      weight:      1.0,
      description: 'Assesses the SME digital maturity, e-commerce readiness (B2C and/or B2B), online presence, digital marketing, shipping and inventory systems, and customer service capabilities.',
    },
  })

  // ── Sections ──────────────────────────────────────────────────
  const dtSections = [
    { id: 'section-5-1', name: 'Digital Maturity & Strategy',       order: 1 },  // Shared (all companies)
    { id: 'section-5-2', name: 'B2C — E-Commerce Planning',         order: 2 },  // B2C only
    { id: 'section-5-3', name: 'B2C — Online Presence',             order: 3 },  // B2C only
    { id: 'section-5-4', name: 'B2C — Digital Marketing',           order: 4 },  // B2C only
    { id: 'section-5-5', name: 'B2C — Shipping & Inventory',        order: 5 },  // B2C only
    { id: 'section-5-6', name: 'B2C — Customer Service',            order: 6 },  // B2C only
    { id: 'section-5-7', name: 'B2B — E-Commerce Planning',         order: 7 },  // B2B only
    { id: 'section-5-8', name: 'B2B — Production Competence',       order: 8 },  // B2B only
    { id: 'section-5-9', name: 'B2B — Online Presence',             order: 9 },  // B2B only
    { id: 'section-5-10', name: 'B2B — Digital Marketing',          order: 10 }, // B2B only
    { id: 'section-5-11', name: 'B2B — Payment, Shipping & Inventory', order: 11 }, // B2B only
    { id: 'section-5-12', name: 'B2B — Customer Service',           order: 12 }, // B2B only
  ]

  for (const s of dtSections) {
    await prisma.section.upsert({
      where:  { id: s.id },
      update: {},
      create: { id: s.id, pillarId: 'pillar-5', name: s.name, order: s.order, weight: 1.0 },
    })
  }

  const dtQuestions = [

    // ════════════════════════════════════════════════════════════
    // SECTION 5.1 — DIGITAL MATURITY & STRATEGY (Shared — all companies)
    // ════════════════════════════════════════════════════════════
    {
      id: 'dt-1-1', number: 'DT1.1', order: 1, sectionId: 'section-5-1', sector: null,
      questionText: 'To which extent does the company have a clear digital transformation strategy with leadership commitment and allocated budget?',
      helpText: '◼ 1: No digital strategy — decisions are ad hoc with no digital budget\n◼ 2: Management is aware of digital importance but no formal strategy exists\n◼ 3: A digital strategy is being developed with some management buy-in\n◼ 4: A documented digital strategy exists with allocated budget and a responsible owner\n◼ 5: A fully implemented digital strategy with KPIs, dedicated team, and regular review cycles',
    },
    {
      id: 'dt-1-2', number: 'DT1.2', order: 2, sectionId: 'section-5-1', sector: null,
      questionText: 'To which extent does the company have skilled people and training programs to support digital operations?',
      helpText: '◼ 1: No digital skills in the team — everything is done manually\n◼ 2: 1-2 people have basic digital skills such as email and social media\n◼ 3: A small team with digital skills but no formal training program\n◼ 4: A capable digital team with ongoing training and defined roles\n◼ 5: A highly skilled digital team with continuous learning, certifications, and clear ownership of all digital functions',
    },
    {
      id: 'dt-1-3', number: 'DT1.3', order: 3, sectionId: 'section-5-1', sector: null,
      questionText: 'To which extent does the company use data and KPIs to measure and improve its digital performance?',
      helpText: '◼ 1: No data tracking or reporting in place\n◼ 2: Basic data collected such as website visits but not analyzed\n◼ 3: Some KPIs defined and tracked but not used for decisions\n◼ 4: Regular KPI reporting used to drive operational decisions\n◼ 5: Full data-driven management with dashboards, automated reporting, and performance-based optimization',
    },
    {
      id: 'dt-1-4', number: 'DT1.4', order: 4, sectionId: 'section-5-1', sector: null,
      questionText: 'To which extent does the company have cybersecurity measures and data privacy controls to protect its digital operations?',
      helpText: '◼ 1: No cybersecurity measures in place\n◼ 2: Basic measures such as passwords and antivirus only\n◼ 3: Standard security practices including access controls and data backups\n◼ 4: Documented security policies with regular reviews and staff awareness training\n◼ 5: Comprehensive cybersecurity program including audits, incident response plan, and compliance with data privacy regulations',
    },

    // ════════════════════════════════════════════════════════════
    // B2C — SECTION 5.2: E-COMMERCE PLANNING
    // ════════════════════════════════════════════════════════════
    {
      id: 'dt-b2c-2-1', number: 'B2C2.1', order: 1, sectionId: 'section-5-2', sector: 'B2C',
      questionText: 'Has your company decided to start e-commerce activities (or is it willing to) after a thorough examination of the different preparations required (strategy, e-payments, shipping, customer service, etc.)?',
      helpText: '◼ 1: No consideration of B2C e-commerce at all\n◼ 2: Interested but no planning or preparation done\n◼ 3: Some preparation done but no formal decision made\n◼ 4: Decision made with a written e-commerce plan covering key areas\n◼ 5: E-commerce fully operational with documented strategy, tested across all preparation areas',
    },
    {
      id: 'dt-b2c-2-2', number: 'B2C2.2', order: 2, sectionId: 'section-5-2', sector: 'B2C',
      questionText: 'Do your products or services comply with quality standards in your target markets?',
      helpText: '◼ 1: No awareness of quality standards in target markets\n◼ 2: Aware of standards but products not yet compliant\n◼ 3: Products comply with some but not all required standards\n◼ 4: Products fully compliant with quality standards in main target markets\n◼ 5: Products certified and compliant with quality standards across all target markets with documentation ready for buyers',
    },
    {
      id: 'dt-b2c-2-3', number: 'B2C2.3', order: 3, sectionId: 'section-5-2', sector: 'B2C',
      questionText: 'Do you know the approximate online market demand for the products in your target markets?',
      helpText: '◼ 1: No research on online demand conducted\n◼ 2: General sense of online demand based on observation only\n◼ 3: Basic research done for 1 target market\n◼ 4: Research on online demand completed for all main target markets\n◼ 5: Comprehensive demand analysis including search volumes, competitor sales data, and trend tracking for all target markets',
    },
    {
      id: 'dt-b2c-2-4', number: 'B2C2.4', order: 4, sectionId: 'section-5-2', sector: 'B2C',
      questionText: 'Have you defined a clear value proposition for your target customer segments?',
      helpText: '◼ 1: No value proposition defined\n◼ 2: General idea of why customers should buy but not formally defined\n◼ 3: Value proposition defined for the main product but not per segment\n◼ 4: Clear value proposition defined per customer segment\n◼ 5: Tested and validated value propositions per segment, regularly reviewed based on customer feedback and market changes',
    },
    {
      id: 'dt-b2c-2-5', number: 'B2C2.5', order: 5, sectionId: 'section-5-2', sector: 'B2C',
      questionText: 'Does your e-commerce strategy enable your business to make a profit after accounting for platform fees, shipping, returns, and marketing costs?',
      helpText: '◼ 1: No profit analysis done for e-commerce\n◼ 2: Basic price set but costs not fully calculated\n◼ 3: Profitability assessed but e-commerce is currently break-even or marginal\n◼ 4: E-commerce is profitable with clear unit economics calculated\n◼ 5: Strong and growing e-commerce profitability with regular review and optimization of all cost components',
    },

    // ════════════════════════════════════════════════════════════
    // B2C — SECTION 5.3: ONLINE PRESENCE
    // ════════════════════════════════════════════════════════════
    {
      id: 'dt-b2c-3-1', number: 'B2C3.1', order: 1, sectionId: 'section-5-3', sector: 'B2C',
      questionText: 'Do you have a website or are you listing your products on a B2C marketplace (e.g., Amazon, eBay, Noon)?',
      helpText: '◼ 1: No website or marketplace presence\n◼ 2: A basic website or inactive marketplace listing exists\n◼ 3: A functional website or active marketplace listing with basic information\n◼ 4: A professional website with complete product listings and/or active marketplace account\n◼ 5: Multiple well-maintained channels (own website + marketplaces) with high seller ratings and traffic',
    },
    {
      id: 'dt-b2c-3-2', number: 'B2C3.2', order: 2, sectionId: 'section-5-3', sector: 'B2C',
      questionText: 'Do you currently have a complete description of your business and products on your website or marketplace account?',
      helpText: '◼ 1: No product descriptions or very minimal information\n◼ 2: Basic product names and prices only\n◼ 3: Descriptions available but incomplete or low quality\n◼ 4: Complete product descriptions with professional images and accurate information\n◼ 5: Rich product content including professional images, videos, detailed specs, reviews, and FAQs',
    },
    {
      id: 'dt-b2c-3-3', number: 'B2C3.3', order: 3, sectionId: 'section-5-3', sector: 'B2C',
      questionText: 'Do you have a payment solution integrated in your website or marketplace store?',
      helpText: '◼ 1: No online payment — buyers must contact you separately\n◼ 2: Basic payment option available but limited to one method\n◼ 3: 2-3 payment methods available\n◼ 4: Multiple payment methods covering the main preferences of target market buyers\n◼ 5: Comprehensive payment solution with multiple gateways, local payment methods, multi-currency, and secure checkout',
    },
    {
      id: 'dt-b2c-3-4', number: 'B2C3.4', order: 4, sectionId: 'section-5-3', sector: 'B2C',
      questionText: 'Do you update the content of your website or marketplace store regularly?',
      helpText: '◼ 1: Content has never been updated since launch\n◼ 2: Content updated less than once every 6 months\n◼ 3: Content updated monthly\n◼ 4: Content updated weekly with new products, promotions, and seasonal updates\n◼ 5: Content updated continuously with a content calendar, A/B testing, and data-driven optimization',
    },
    {
      id: 'dt-b2c-3-5', number: 'B2C3.5', order: 5, sectionId: 'section-5-3', sector: 'B2C',
      questionText: 'Is your website or marketplace store optimised for search engines (SEO) and are you tracking your website analytics?',
      helpText: '◼ 1: No SEO optimization and no analytics tracking\n◼ 2: Basic SEO applied (page titles) but no analytics setup\n◼ 3: Some SEO practices applied and basic analytics set up but not reviewed regularly\n◼ 4: Good SEO practices with regular analytics review driving content decisions\n◼ 5: Advanced SEO strategy with keyword research, backlink building, technical SEO, and analytics-driven continuous improvement',
    },

    // ════════════════════════════════════════════════════════════
    // B2C — SECTION 5.4: DIGITAL MARKETING
    // ════════════════════════════════════════════════════════════
    {
      id: 'dt-b2c-4-1', number: 'B2C4.1', order: 1, sectionId: 'section-5-4', sector: 'B2C',
      questionText: 'Do you use digital marketing tactics (email marketing, social media, SEM, etc.) to promote your e-commerce business?',
      helpText: '◼ 1: No digital marketing activities\n◼ 2: Occasional social media posts with no strategy\n◼ 3: Regular use of 1-2 channels but no formal marketing plan\n◼ 4: Active use of multiple channels with a documented digital marketing plan\n◼ 5: Comprehensive digital marketing strategy using multiple channels, content calendar, paid and organic campaigns with performance tracking',
    },
    {
      id: 'dt-b2c-4-2', number: 'B2C4.2', order: 2, sectionId: 'section-5-4', sector: 'B2C',
      questionText: 'Are your social media accounts linked to your website or marketplace store?',
      helpText: '◼ 1: No social media accounts or not linked to any sales channel\n◼ 2: Social media accounts exist but not linked to website/store\n◼ 3: Some accounts linked but not all\n◼ 4: All social media accounts linked to website/store with consistent branding\n◼ 5: Full social commerce integration with shoppable posts, linked channels, and social media driving measurable sales',
    },
    {
      id: 'dt-b2c-4-3', number: 'B2C4.3', order: 3, sectionId: 'section-5-4', sector: 'B2C',
      questionText: 'Do you regularly publish content on your digital marketing channels and track your digital marketing activities?',
      helpText: '◼ 1: No regular publishing or tracking\n◼ 2: Posting less than once a month with no tracking\n◼ 3: Weekly posting on 1-2 channels with basic tracking\n◼ 4: Regular posting across multiple channels with performance tracking and reporting\n◼ 5: Daily publishing across channels with a full content calendar, performance dashboard, and data-driven content strategy',
    },
    {
      id: 'dt-b2c-4-4', number: 'B2C4.4', order: 4, sectionId: 'section-5-4', sector: 'B2C',
      questionText: 'Have you established goals and KPIs for your digital marketing activities?',
      helpText: '◼ 1: No goals or KPIs for digital marketing\n◼ 2: General goals exist but no measurable KPIs defined\n◼ 3: KPIs defined but not tracked consistently\n◼ 4: Clear KPIs tracked monthly with targets and reporting\n◼ 5: Comprehensive KPI framework with automated dashboards, regular review, and performance-driven budget allocation',
    },
    {
      id: 'dt-b2c-4-5', number: 'B2C4.5', order: 5, sectionId: 'section-5-4', sector: 'B2C',
      questionText: 'Do you have an effective paid advertising strategy with a good return on investment (ROI)?',
      helpText: '◼ 1: No paid advertising used\n◼ 2: Occasional paid ads with no strategy or ROI tracking\n◼ 3: Some paid advertising with basic tracking but ROI not measured\n◼ 4: Regular paid advertising campaigns with ROI tracking and optimization\n◼ 5: Advanced paid advertising strategy with A/B testing, audience targeting, retargeting, and strong positive ROI consistently achieved',
    },

    // ════════════════════════════════════════════════════════════
    // B2C — SECTION 5.5: SHIPPING & INVENTORY
    // ════════════════════════════════════════════════════════════
    {
      id: 'dt-b2c-5-1', number: 'B2C5.1', order: 1, sectionId: 'section-5-5', sector: 'B2C',
      questionText: 'Do you clearly communicate shipping times and costs on your website or marketplace store?',
      helpText: '◼ 1: No shipping information communicated to buyers\n◼ 2: Basic shipping information available but incomplete\n◼ 3: Shipping times and costs clearly stated for main markets\n◼ 4: Full shipping information clearly displayed including estimated delivery dates per country\n◼ 5: Real-time shipping calculator integrated with multiple carrier options, estimated delivery dates, and tracking links provided automatically',
    },
    {
      id: 'dt-b2c-5-2', number: 'B2C5.2', order: 2, sectionId: 'section-5-5', sector: 'B2C',
      questionText: 'Do you offer several shipping options to your customers (e.g., standard, express, free shipping threshold)?',
      helpText: '◼ 1: Only one shipping option available\n◼ 2: Two shipping options available\n◼ 3: Multiple shipping options available but no free shipping option\n◼ 4: Multiple shipping options including a free shipping threshold for qualifying orders\n◼ 5: Full range of shipping options with free shipping, express, and same-day delivery for local markets',
    },
    {
      id: 'dt-b2c-5-3', number: 'B2C5.3', order: 3, sectionId: 'section-5-5', sector: 'B2C',
      questionText: 'Do you accept returns and facilitate the return shipment of goods from international customers?',
      helpText: '◼ 1: No returns accepted\n◼ 2: Returns accepted locally only — international returns not managed\n◼ 3: International returns accepted but process is complex and not clearly communicated\n◼ 4: Clear returns policy with a process for international returns communicated on all channels\n◼ 5: Customer-friendly international returns with prepaid return labels for key markets and automated refund processing',
    },
    {
      id: 'dt-b2c-5-4', number: 'B2C5.4', order: 4, sectionId: 'section-5-5', sector: 'B2C',
      questionText: 'Do you understand the duties and tax obligations arising from cross-border shipments to your target markets?',
      helpText: '◼ 1: No knowledge of cross-border duties or taxes\n◼ 2: Basic awareness but no practical experience\n◼ 3: Understanding of duties and taxes for 1-2 target markets\n◼ 4: Good knowledge of duties and taxes for all main target markets\n◼ 5: Full expertise with DDP (Delivered Duty Paid) options offered to buyers and automated duties calculation at checkout',
    },
    {
      id: 'dt-b2c-5-5', number: 'B2C5.5', order: 5, sectionId: 'section-5-5', sector: 'B2C',
      questionText: 'Do you have an integrated inventory system to manage stock levels, track orders, and ensure on-time fulfillment?',
      helpText: '◼ 1: No inventory system — manual tracking on paper or spreadsheets\n◼ 2: Basic spreadsheet-based tracking\n◼ 3: A basic inventory software in place but not integrated with sales channels\n◼ 4: Integrated inventory system connected to online sales channels with real-time stock updates\n◼ 5: Fully automated inventory management integrated with all sales channels and fulfillment partners with predictive restocking',
    },

    // ════════════════════════════════════════════════════════════
    // B2C — SECTION 5.6: CUSTOMER SERVICE
    // ════════════════════════════════════════════════════════════
    {
      id: 'dt-b2c-6-1', number: 'B2C6.1', order: 1, sectionId: 'section-5-6', sector: 'B2C',
      questionText: 'Do you provide basic contact information (e.g. email, phone, contact form) on your website or marketplace store?',
      helpText: '◼ 1: No contact information available online\n◼ 2: Only one contact method available and hard to find\n◼ 3: Basic contact information available on website/store\n◼ 4: Multiple contact methods clearly displayed including live chat or contact form\n◼ 5: Full contact options prominently displayed including live chat, email, phone, and WhatsApp with fast response commitment',
    },
    {
      id: 'dt-b2c-6-2', number: 'B2C6.2', order: 2, sectionId: 'section-5-6', sector: 'B2C',
      questionText: 'Do you have a customer support service or a person in charge of handling customer service inquiries?',
      helpText: '◼ 1: No dedicated customer service — inquiries handled informally\n◼ 2: Owner handles customer service when available\n◼ 3: A dedicated person handles customer service but with no formal process\n◼ 4: A dedicated customer service person or team with a defined process and tools\n◼ 5: A professional customer service team with ticketing system, SLA targets, and multi-channel support',
    },
    {
      id: 'dt-b2c-6-3', number: 'B2C6.3', order: 3, sectionId: 'section-5-6', sector: 'B2C',
      questionText: 'On average, does your customer support respond to customer enquiries in less than 48 hours?',
      helpText: '◼ 1: Response time is more than 1 week or no response at all\n◼ 2: Response time is 4-7 days\n◼ 3: Response time is 2-3 days\n◼ 4: Response time is within 48 hours consistently\n◼ 5: Response time is within 24 hours with automated acknowledgment sent immediately',
    },
    {
      id: 'dt-b2c-6-4', number: 'B2C6.4', order: 4, sectionId: 'section-5-6', sector: 'B2C',
      questionText: 'Do you measure customer satisfaction (e.g., reviews, ratings, surveys) and use the results to improve your service?',
      helpText: '◼ 1: No customer satisfaction measurement in place\n◼ 2: Informal feedback collected occasionally\n◼ 3: Customer reviews collected but not systematically analyzed\n◼ 4: Regular satisfaction measurement with results used to improve products and service\n◼ 5: Comprehensive satisfaction measurement including NPS, reviews management, and systematic improvement program',
    },
    {
      id: 'dt-b2c-6-5', number: 'B2C6.5', order: 5, sectionId: 'section-5-6', sector: 'B2C',
      questionText: 'Do you use a Customer Relationship Management (CRM) system and customer data to manage relationships and personalize activities for top customers?',
      helpText: '◼ 1: No CRM — customer data stored in personal notebooks or memory\n◼ 2: Basic spreadsheet used to track customer contacts\n◼ 3: A CRM system is in place but used only for basic contact management\n◼ 4: CRM actively used to track purchases, interactions, and personalize follow-ups\n◼ 5: Advanced CRM integrated with e-commerce and marketing platforms, with automated workflows, segmentation, and loyalty programs',
    },

    // ════════════════════════════════════════════════════════════
    // B2B — SECTION 5.7: E-COMMERCE PLANNING
    // ════════════════════════════════════════════════════════════
    {
      id: 'dt-b2b-7-1', number: 'B2B7.1', order: 1, sectionId: 'section-5-7', sector: 'B2B',
      questionText: 'Did your company decide to launch B2B e-commerce activities after examining all necessary preparations (strategy, e-payments, shipping, customer support, etc.)?',
      helpText: '◼ 1: No consideration of B2B e-commerce — relying entirely on traditional sales\n◼ 2: Interested but no planning or preparation done\n◼ 3: Some preparation completed but no formal decision made\n◼ 4: Decision made with a written B2B e-commerce plan covering all key areas\n◼ 5: B2B e-commerce fully operational with documented strategy covering all preparation areas and measurable results',
    },
    {
      id: 'dt-b2b-7-2', number: 'B2B7.2', order: 2, sectionId: 'section-5-7', sector: 'B2B',
      questionText: 'Have the potential B2B customers most likely to buy your products online been identified, and have you defined a clear value proposition for each target segment?',
      helpText: '◼ 1: No target B2B segments or value proposition defined\n◼ 2: General idea of target buyers but no formal segmentation\n◼ 3: Target segments identified but value proposition not clearly articulated\n◼ 4: Clear target segments with defined value propositions\n◼ 5: Detailed buyer personas, tested value propositions, and customer journey maps regularly updated per segment',
    },
    {
      id: 'dt-b2b-7-3', number: 'B2B7.3', order: 3, sectionId: 'section-5-7', sector: 'B2B',
      questionText: 'Do you know the strengths and weaknesses of your direct B2B e-commerce competitors and have you conducted market research to identify online business opportunities?',
      helpText: '◼ 1: No competitor analysis or online market research done\n◼ 2: General awareness of competitors but no formal analysis\n◼ 3: Basic competitor analysis or market research done (not both)\n◼ 4: Competitor analysis and market research completed for main target markets\n◼ 5: Regular and comprehensive competitor benchmarking and market research covering all target markets and channels',
    },
    {
      id: 'dt-b2b-7-4', number: 'B2B7.4', order: 4, sectionId: 'section-5-7', sector: 'B2B',
      questionText: 'Does your B2B e-commerce strategy enable your business to make a profit and do you use a clear pricing strategy (e.g., cost-plus, value-based, competitor-based)?',
      helpText: '◼ 1: No pricing strategy for B2B online sales\n◼ 2: Basic pricing applied without accounting for e-commerce costs\n◼ 3: Pricing strategy developed but profitability not fully validated\n◼ 4: Clear pricing strategy that ensures profitability for B2B online sales\n◼ 5: Market-specific and dynamic pricing strategy with volume discounts, profitability tracking per buyer, and regular review',
    },
    {
      id: 'dt-b2b-7-5', number: 'B2B7.5', order: 5, sectionId: 'section-5-7', sector: 'B2B',
      questionText: 'Have you identified the Key Performance Indicators (KPIs) you will use to measure the success of your B2B e-commerce activities?',
      helpText: '◼ 1: No KPIs defined for B2B e-commerce\n◼ 2: 1-2 basic metrics tracked such as number of orders\n◼ 3: Several KPIs defined but not tracked consistently\n◼ 4: A clear set of KPIs tracked regularly with targets\n◼ 5: Comprehensive KPI framework with automated dashboards, targets, and regular strategic reviews',
    },

    // ════════════════════════════════════════════════════════════
    // B2B — SECTION 5.8: PRODUCTION COMPETENCE
    // ════════════════════════════════════════════════════════════
    {
      id: 'dt-b2b-8-1', number: 'B2B8.1', order: 1, sectionId: 'section-5-8', sector: 'B2B',
      questionText: 'Is your Minimum Order Quantity (MOQ) adapted to the demand and purchasing patterns of your potential B2B customers?',
      helpText: '◼ 1: MOQ is fixed and very high — not suitable for most international B2B buyers\n◼ 2: MOQ reviewed occasionally but not adapted to buyer needs\n◼ 3: MOQ partially flexible for some buyers or markets\n◼ 4: MOQ adapted to different buyer segments and market requirements\n◼ 5: Fully flexible MOQ policy with tiered pricing, trial order options, and clearly communicated on all sales channels',
    },
    {
      id: 'dt-b2b-8-2', number: 'B2B8.2', order: 2, sectionId: 'section-5-8', sector: 'B2B',
      questionText: 'Do your products or services comply with quality standards and certification requirements in your target B2B export markets?',
      helpText: '◼ 1: No awareness of quality or certification requirements in target B2B markets\n◼ 2: Aware of requirements but products are not yet compliant\n◼ 3: Products comply with some but not all required standards\n◼ 4: Products fully compliant with standards in main target markets with documentation ready\n◼ 5: Products certified and compliant across all target markets with proactive monitoring of new requirements',
    },
    {
      id: 'dt-b2b-8-3', number: 'B2B8.3', order: 3, sectionId: 'section-5-8', sector: 'B2B',
      questionText: 'Are you able to adapt your products or services based on B2B customer needs (e.g., product name, size, price, design, special packaging)?',
      helpText: '◼ 1: No customization possible — one standard product only\n◼ 2: Very limited customization such as labeling only\n◼ 3: Moderate customization capability for some product features\n◼ 4: Wide customization capability covering most B2B buyer requirements\n◼ 5: Full OEM/ODM capability with rapid prototyping, custom design, and dedicated account management for key buyers',
    },
    {
      id: 'dt-b2b-8-4', number: 'B2B8.4', order: 4, sectionId: 'section-5-8', sector: 'B2B',
      questionText: 'Are you able to customise your labelling and packaging based on target market and B2B customer needs?',
      helpText: '◼ 1: No packaging or labeling customization possible\n◼ 2: Basic labeling customization only (e.g., adding a sticker)\n◼ 3: Partial packaging customization with limited options\n◼ 4: Full packaging and labeling customization meeting most B2B buyer requirements\n◼ 5: Advanced packaging customization including private label, multilingual labels, market-specific compliance labeling, and sustainable packaging options',
    },

    // ════════════════════════════════════════════════════════════
    // B2B — SECTION 5.9: ONLINE PRESENCE
    // ════════════════════════════════════════════════════════════
    {
      id: 'dt-b2b-9-1', number: 'B2B9.1', order: 1, sectionId: 'section-5-9', sector: 'B2B',
      questionText: 'Do you have a professional website or active listings on B2B marketplaces (e.g., Alibaba, Made-in-China, Global Sources, industry-specific portals)?',
      helpText: '◼ 1: No website or B2B marketplace presence\n◼ 2: A basic website or inactive B2B marketplace listing\n◼ 3: A functional website or active B2B marketplace listing with basic information\n◼ 4: A professional website with full B2B product catalogue and/or active verified marketplace account\n◼ 5: Multiple high-performing B2B channels with strong buyer ratings, verified status, and consistent lead generation',
    },
    {
      id: 'dt-b2b-9-2', number: 'B2B9.2', order: 2, sectionId: 'section-5-9', sector: 'B2B',
      questionText: 'Do you have a comprehensive digital product catalogue (interactive listing of all products with technical specs, MOQ, pricing tiers, and certifications) to help B2B buyers make a purchase decision?',
      helpText: '◼ 1: No digital product catalogue\n◼ 2: Basic product list in PDF or spreadsheet format\n◼ 3: Digital catalogue with basic information but missing key B2B details\n◼ 4: Complete digital catalogue with technical specs, MOQ, pricing tiers, and product certifications\n◼ 5: Interactive digital catalogue with downloadable spec sheets, sample request integration, pricing calculator, and regular updates',
    },
    {
      id: 'dt-b2b-9-3', number: 'B2B9.3', order: 3, sectionId: 'section-5-9', sector: 'B2B',
      questionText: 'Do you update the content of your B2B website or marketplace store regularly and track and analyse your analytics?',
      helpText: '◼ 1: Content never updated and no analytics tracking\n◼ 2: Content updated rarely (less than twice a year) with no analytics\n◼ 3: Content updated quarterly with basic analytics setup\n◼ 4: Content updated monthly with regular analytics review driving decisions\n◼ 5: Content continuously optimized based on analytics, buyer behavior data, and regular A/B testing',
    },

    // ════════════════════════════════════════════════════════════
    // B2B — SECTION 5.10: DIGITAL MARKETING
    // ════════════════════════════════════════════════════════════
    {
      id: 'dt-b2b-10-1', number: 'B2B10.1', order: 1, sectionId: 'section-5-10', sector: 'B2B',
      questionText: 'Have you identified and are you using the right B2B marketing channels (e.g., LinkedIn, email marketing, content marketing, SEO, industry tradeshows, direct mail) to promote your e-commerce business?',
      helpText: '◼ 1: No B2B marketing channels identified or used\n◼ 2: 1 channel used occasionally without strategy\n◼ 3: 2-3 channels identified and used but without coordination\n◼ 4: Multiple coordinated channels with a documented B2B marketing plan\n◼ 5: Full B2B omnichannel marketing strategy with channel-specific KPIs, content calendar, and performance tracking',
    },
    {
      id: 'dt-b2b-10-2', number: 'B2B10.2', order: 2, sectionId: 'section-5-10', sector: 'B2B',
      questionText: 'Do you have active B2B social media channels (e.g., LinkedIn, WhatsApp Business, Facebook) with regular professional content?',
      helpText: '◼ 1: No B2B social media presence\n◼ 2: Accounts exist but rarely updated\n◼ 3: Regular posting on 1-2 platforms but not strategic\n◼ 4: Active professional presence on key B2B platforms with consistent branding and engagement\n◼ 5: Strong B2B social media presence with thought leadership content, regular engagement with target buyers, and social selling activities',
    },
    {
      id: 'dt-b2b-10-3', number: 'B2B10.3', order: 3, sectionId: 'section-5-10', sector: 'B2B',
      questionText: 'Is your website or B2B marketplace store optimised for search engines (SEO) and do you have a marketing team (in-house or outsourced) capable of digital marketing?',
      helpText: '◼ 1: No SEO and no digital marketing capability\n◼ 2: Basic SEO applied but no dedicated digital marketing resource\n◼ 3: Some SEO and a part-time person handles digital marketing\n◼ 4: Good SEO practices with a capable digital marketing person or team\n◼ 5: Advanced SEO strategy plus a skilled digital marketing team (in-house or outsourced) driving consistent lead generation',
    },
    {
      id: 'dt-b2b-10-4', number: 'B2B10.4', order: 4, sectionId: 'section-5-10', sector: 'B2B',
      questionText: 'Have you established clear goals and KPIs for your B2B digital marketing activities and do you have a paid advertising strategy with measurable ROI?',
      helpText: '◼ 1: No goals, KPIs, or paid advertising\n◼ 2: General goals defined but no KPIs and no paid advertising strategy\n◼ 3: Some KPIs defined and basic paid advertising tried but ROI not measured\n◼ 4: Clear KPIs tracked regularly and paid advertising with ROI tracking in place\n◼ 5: Comprehensive KPI framework, automated reporting, and advanced paid advertising with strong positive ROI and continuous optimization',
    },

    // ════════════════════════════════════════════════════════════
    // B2B — SECTION 5.11: PAYMENT, SHIPPING & INVENTORY
    // ════════════════════════════════════════════════════════════
    {
      id: 'dt-b2b-11-1', number: 'B2B11.1', order: 1, sectionId: 'section-5-11', sector: 'B2B',
      questionText: 'Are you able to propose all the shipping options your B2B clients require (e.g., FOB, CIF, EXW, DDP, express freight, sea freight)?',
      helpText: '◼ 1: Only one shipping option available — buyers must arrange their own shipping\n◼ 2: 1-2 shipping terms offered but not all required by target buyers\n◼ 3: Multiple shipping options available but not all Incoterms mastered\n◼ 4: All commonly requested shipping options and Incoterms offered to buyers\n◼ 5: Full range of Incoterms offered with clear pricing, freight forwarding partnerships, and real-time shipment tracking for buyers',
    },
    {
      id: 'dt-b2b-11-2', number: 'B2B11.2', order: 2, sectionId: 'section-5-11', sector: 'B2B',
      questionText: 'Are you able to manage online B2B transactions and provide the different types of payments required by international buyers (e.g., trade credit, purchase orders, bank wire transfers, credit card, digital payment)?',
      helpText: '◼ 1: Only accepts cash or local bank transfers\n◼ 2: Basic international wire transfer only\n◼ 3: 2-3 payment methods including wire transfer and basic online payment\n◼ 4: Multiple payment methods covering most international B2B buyer preferences\n◼ 5: Comprehensive payment solution including trade credit, letters of credit, multiple digital payment methods, and multi-currency support',
    },
    {
      id: 'dt-b2b-11-3', number: 'B2B11.3', order: 3, sectionId: 'section-5-11', sector: 'B2B',
      questionText: 'Do you understand the duties and tax obligations arising from cross-border shipments and are you familiar with international shipping regulations and requirements?',
      helpText: '◼ 1: No knowledge of cross-border duties, taxes, or international shipping regulations\n◼ 2: Basic awareness but no practical experience\n◼ 3: Understanding of duties and shipping regulations for 1-2 target markets\n◼ 4: Good knowledge of cross-border regulations for all main target markets\n◼ 5: Full expertise in international trade regulations with automated compliance checks, customs documentation, and DDP options for key buyers',
    },
    {
      id: 'dt-b2b-11-4', number: 'B2B11.4', order: 4, sectionId: 'section-5-11', sector: 'B2B',
      questionText: 'Do you have an integrated inventory management system to manage stock, fulfillment, order tracking, and real-time inventory figures for B2B orders?',
      helpText: '◼ 1: No inventory system — manual tracking on paper or spreadsheets\n◼ 2: Basic spreadsheet-based inventory tracking\n◼ 3: A basic inventory software in place but not integrated with B2B sales channels\n◼ 4: Integrated inventory system connected to B2B sales channels with real-time stock and order tracking\n◼ 5: Fully automated inventory management integrated with all channels, ERP, and fulfillment partners with predictive restocking and EDI capability',
    },

    // ════════════════════════════════════════════════════════════
    // B2B — SECTION 5.12: CUSTOMER SERVICE
    // ════════════════════════════════════════════════════════════
    {
      id: 'dt-b2b-12-1', number: 'B2B12.1', order: 1, sectionId: 'section-5-12', sector: 'B2B',
      questionText: 'Do you provide clear contact information (e.g., email, phone, Skype, contact form, Q&A) on your website or marketplace store and have a dedicated person for handling B2B inquiries?',
      helpText: '◼ 1: No contact information available online and no dedicated B2B contact person\n◼ 2: Basic contact available but B2B inquiries handled informally\n◼ 3: Contact information available and a person assigned for B2B inquiries\n◼ 4: Multiple contact methods with a dedicated B2B sales/support person and defined process\n◼ 5: Professional B2B customer service team with dedicated account managers, ticketing system, and SLA commitments',
    },
    {
      id: 'dt-b2b-12-2', number: 'B2B12.2', order: 2, sectionId: 'section-5-12', sector: 'B2B',
      questionText: 'On average, does your customer support respond to B2B customer inquiries in less than 24 hours?',
      helpText: '◼ 1: Response time is more than 1 week or no response at all\n◼ 2: Response time is 4-7 days\n◼ 3: Response time is 2-3 days\n◼ 4: Response time is within 24 hours consistently\n◼ 5: Response time is within a few hours with automated acknowledgment sent immediately and dedicated account managers for key buyers',
    },
    {
      id: 'dt-b2b-12-3', number: 'B2B12.3', order: 3, sectionId: 'section-5-12', sector: 'B2B',
      questionText: 'Are you able to meet with your B2B customers both face to face (trade shows, visits) and virtually (video calls, online demos) when needed?',
      helpText: '◼ 1: No capability for meetings beyond phone calls\n◼ 2: Basic video call capability but no structured meeting process\n◼ 3: Regular virtual meetings using standard tools for some buyers\n◼ 4: Professional virtual and in-person meeting capability with product presentations and demos\n◼ 5: Full omnichannel engagement with virtual showrooms, live demos, webinars, structured key account visit programs, and trade show participation',
    },
    {
      id: 'dt-b2b-12-4', number: 'B2B12.4', order: 4, sectionId: 'section-5-12', sector: 'B2B',
      questionText: 'Do you use a CRM system to manage B2B buyer relationships, track purchases and interactions, and tailor sales activities for your top customers?',
      helpText: '◼ 1: No CRM — buyer data stored informally\n◼ 2: Basic spreadsheet used to track buyer contacts\n◼ 3: A CRM system in place but used only for basic contact management\n◼ 4: CRM actively used to track all buyer interactions, purchases, and personalize follow-ups\n◼ 5: Advanced CRM integrated with B2B e-commerce and ERP platforms, with automated workflows, buyer segmentation, and account-based sales activities',
    },
    {
      id: 'dt-b2b-12-5', number: 'B2B12.5', order: 5, sectionId: 'section-5-12', sector: 'B2B',
      questionText: 'Have you identified customer retention metrics to measure B2B customer satisfaction (e.g., repeat order rate, NPS, customer lifetime value) and do you use this data to improve service?',
      helpText: '◼ 1: No retention metrics or satisfaction measurement in place\n◼ 2: Basic satisfaction feedback collected informally\n◼ 3: Some retention metrics tracked but not systematically used\n◼ 4: Regular retention measurement with results used to improve service and prioritize key accounts\n◼ 5: Comprehensive retention program with NPS, CLV tracking, structured loyalty/partnership programs, and data-driven account growth strategies',
    },
  ]

  for (const q of dtQuestions) {
    await prisma.question.upsert({
      where:  { id: q.id },
      update: {},
      create: {
        id:           q.id,
        sectionId:    q.sectionId,
        number:       q.number,
        questionText: q.questionText,
        helpText:     q.helpText,
        order:        q.order,
        sector:       q.sector,
      },
    })
  }

  const b2cCount = dtQuestions.filter(q => q.sector === 'B2C').length
  const b2bCount = dtQuestions.filter(q => q.sector === 'B2B').length
  const sharedCount = dtQuestions.filter(q => q.sector === null).length
  console.log(`✅ Digital Transformation pillar seeded:`)
  console.log(`   Shared (all companies): ${sharedCount} questions`)
  console.log(`   B2C only:               ${b2cCount} questions`)
  console.log(`   B2B only:               ${b2bCount} questions`)
  console.log(`   Total:                  ${dtQuestions.length} questions`)

  // Recommendation rules for Digital Transformation
  const dtRules = [
    { id: 'rule-dt-lt40', triggerScope: 'Digital Transformation & E-Commerce Readiness', triggerCondition: 'lt:40', recommendation: 'The company needs significant digital investment before pursuing e-commerce. Start by developing a basic digital strategy, building a professional website, and training staff on digital tools.', priority: 1 },
    { id: 'rule-dt-lt70', triggerScope: 'Digital Transformation & E-Commerce Readiness', triggerCondition: 'lt:70', recommendation: 'Strengthen digital capabilities by implementing a CRM system, improving SEO, developing a paid advertising strategy, and integrating inventory management with online sales channels.', priority: 2 },
  ]
  for (const rule of dtRules) {
    await prisma.recommendationRule.upsert({
      where:  { id: rule.id },
      update: {},
      create: rule,
    })
  }
  console.log('✅ Digital Transformation recommendation rules added')

  const rules = [
    { id: 'rule-prod-lt40',  triggerScope: 'Product Performance',                     triggerCondition: 'lt:40', recommendation: 'Focus on improving product quality, packaging, and labeling to meet international standards before attempting to export.', priority: 1 },
    { id: 'rule-mkt-lt40',   triggerScope: 'Market Performance',                      triggerCondition: 'lt:40', recommendation: 'Conduct detailed market research for target markets and develop a formal market entry strategy with an allocated budget.', priority: 1 },
    { id: 'rule-mgmt-lt40',  triggerScope: 'Management & Organizational Performance', triggerCondition: 'lt:40', recommendation: 'Establish a dedicated export unit with qualified staff and develop a documented export business plan.', priority: 1 },
    { id: 'rule-fin-lt40',   triggerScope: 'Financial Performance',                   triggerCondition: 'lt:40', recommendation: 'Strengthen financial systems and improve cash flow management before pursuing export markets.', priority: 1 },
    { id: 'rule-prod-lt70',  triggerScope: 'Product Performance',                     triggerCondition: 'lt:70', recommendation: 'Consider obtaining quality certifications (ISO, HACCP) and investing in R&D to improve product competitiveness in export markets.', priority: 2 },
    { id: 'rule-mkt-lt70',   triggerScope: 'Market Performance',                      triggerCondition: 'lt:70', recommendation: 'Expand export promotion activities, participate in international trade fairs, and develop stronger relationships with foreign distributors.', priority: 2 },
    { id: 'rule-mgmt-lt70',  triggerScope: 'Management & Organizational Performance', triggerCondition: 'lt:70', recommendation: 'Invest in IT infrastructure, implement an ERP system, and develop a digital transformation strategy to support export operations.', priority: 2 },
    { id: 'rule-fin-lt70',   triggerScope: 'Financial Performance',                   triggerCondition: 'lt:70', recommendation: 'Develop export-specific financial planning and explore export financing options including letters of credit and export credit insurance.', priority: 2 },
  ]
  for (const rule of rules) {
    await prisma.recommendationRule.upsert({ where: { id: rule.id }, update: {}, create: rule })
  }
  console.log('✅ Recommendation rules seeded')

  console.log('\n🎉 Database seeded successfully!')
  console.log('   Core questions:   37 (4 pillars)')
  console.log('   Sector questions: 50 (10 sectors x 5 questions each)')
  console.log('   Total questions:  87')
  console.log('\n   Admin:  admin@era.jo  / admin123')
  console.log('   Expert: expert@era.jo / expert123')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
