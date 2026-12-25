// PHSAR.ASIA – guide pages /guides/… and /km/guides/… (owner, 2026-12-25). Page: api/guide.js.
// Each text is [English, Khmer]. b = blocks (always 4, so the 2 × 2 grid is full); src = where the rules come from; to = Buy / Rent / Sell pages it leads to.
// Facts about law, tax and official services come only from the sources listed – check them again before changing a number.
const CATS = {
  vehicles: ['Cars and motorbikes', 'រថយន្ត និងម៉ូតូ'], property: ['Property', 'ផ្ទះ និងដី'], phones: ['Phones and electronics', 'ទូរស័ព្ទ និងអេឡិចត្រូនិច'],
  jobs: ['Jobs', 'ការងារ'], selling: ['Selling and safety', 'ការលក់ និងសុវត្ថិភាព'], cities: ['Cities', 'ទីក្រុង'] };
const GUIDES = [
{ s: 'check-a-used-car', c: 'vehicles', post: 'Cars', on: ['cars'], to: ['/buy/cars', '/buy/cars/toyota', '/buy/cars/lexus', '/rent/cars'],
  t: ['How to check a used car in Cambodia', 'របៀបពិនិត្យរថយន្តមួយទឹក មុនពេលទិញ'],
  d: ['What to look at before you pay for a used car: papers, body, engine, hybrid battery and test drive.', 'អ្វីដែលត្រូវពិនិត្យមុនពេលបង់ប្រាក់ទិញរថយន្តមួយទឹក៖ ឯកសារ តួឡាន ម៉ាស៊ីន ថ្មហាយប្រ៊ីដ និងការបើកសាកល្បង។'],
  b: [
   [['Papers first', 'ពិនិត្យឯកសារមុន'], [
    ['The chassis number on the car must match the vehicle card and the tax papers.', 'លេខតួលើឡានត្រូវដូចគ្នានឹងលេខនៅលើកាតគ្រី និងក្រដាសពន្ធ។'],
    ['The name on the card should be the seller’s. If not, ask who the owner is and meet them.', 'ឈ្មោះលើកាតគ្រីគួរតែជាឈ្មោះអ្នកលក់។ បើមិនមែន សូមសួររកម្ចាស់ ហើយជួបគាត់ផ្ទាល់។'],
    ['A car sold with tax papers only is not registered yet. Add the cost of the plate and card to the price.', 'ឡានដែលមានតែក្រដាសពន្ធ គឺមិនទាន់ចុះបញ្ជីទេ។ សូមគិតថ្លៃស្លាកលេខ និងកាតគ្រីបន្ថែមលើតម្លៃឡាន។']]],
   [['Body: accident or flood', 'តួឡាន៖ ធ្លាប់បុក ឬលិចទឹក'], [
    ['Look along the doors in daylight. Uneven gaps or a different paint colour mean a repair.', 'មើលតាមបណ្តោយទ្វារពេលថ្ងៃ។ ចន្លោះមិនស្មើគ្នា ឬពណ៌ថ្នាំខុសគ្នា មានន័យថាធ្លាប់ជួសជុល។'],
    ['Lift the boot carpet and pull the seat belts out fully: mud, rust or a damp smell point to flood water.', 'បើកកម្រាលក្នុងគូទឡាន ហើយទាញខ្សែក្រវាត់ឱ្យអស់។ ភក់ ច្រែះ ឬក្លិនសើម អាចបញ្ជាក់ថាឡានធ្លាប់លិចទឹក។'],
    ['Many cars come used from abroad. Ask for the import history and search the chassis number online.', 'ឡានជាច្រើននាំចូលពីបរទេសជាឡានមួយទឹក។ សូមសួរប្រវត្តិនាំចូល និងស្វែងរកលេខតួតាមអ៊ីនធឺណិត។']]],
   [['Engine and hybrid battery', 'ម៉ាស៊ីន និងថ្មហាយប្រ៊ីដ'], [
    ['Ask for a cold start. Smoke, knocking or a warning light that stays on is a reason to stop.', 'សុំបញ្ឆេះពេលម៉ាស៊ីននៅត្រជាក់។ បើមានផ្សែង សំឡេងគោះ ឬភ្លើងព្រមានមិនរលត់ សូមកុំប្រញាប់ទិញ។'],
    ['For a Prius or another hybrid, have a garage read the battery with a scanner. A weak battery is an expensive repair.', 'សម្រាប់ Prius ឬឡានហាយប្រ៊ីដផ្សេង សូមឱ្យយានដ្ឋានឆែកថ្មដោយម៉ាស៊ីនស្កេន។ ថ្មខ្សោយ ចំណាយជួសជុលច្រើន។'],
    ['Compare the mileage with the wear on the pedals, the wheel and the seat.', 'ប្រៀបធៀបលេខគីឡូម៉ែត្រ ជាមួយភាពសឹករបស់ឈ្នាន់ ចង្កូត និងកៅអី។']]],
   [['Test drive and price', 'បើកសាកល្បង និងតម្លៃ'], [
    ['Drive at least 20 minutes, slow and fast. Test the brakes, the gearbox and the air con.', 'បើកសាកយ៉ាងតិច ២០ នាទី ទាំងយឺត ទាំងលឿន។ សាកហ្វ្រាំង ប្រអប់លេខ និងម៉ាស៊ីនត្រជាក់។'],
    ['Pay a mechanic you choose yourself to look at it. It costs little next to a bad engine.', 'ជួលជាងដែលអ្នកជ្រើសរើសខ្លួនឯងឱ្យពិនិត្យ។ ថ្លៃនេះតិចជាងការជួសជុលម៉ាស៊ីនខូចឆ្ងាយណាស់។'],
    ['Compare several ads of the same model and year, then offer your price.', 'ប្រៀបធៀបការផ្សាយច្រើនដែលមានម៉ូដែល និងឆ្នាំដូចគ្នា រួចសឹមតថ្លៃ។']]]] },
{ s: 'transfer-vehicle-ownership', c: 'vehicles', post: 'Motorbikes', on: ['cars', 'motorbikes'], to: ['/buy/motorbikes', '/buy/cars', '/sell/motorbikes', '/sell/cars'],
  t: ['How to transfer a car or motorbike to your name', 'របៀបផ្ទេរឈ្មោះរថយន្ត ឬម៉ូតូ'],
  d: ['Why the transfer matters, where to do it in Cambodia, the 4% tax on cars and what to prepare.', 'ហេតុអ្វីត្រូវផ្ទេរឈ្មោះ ធ្វើនៅទីណា ពន្ធ ៤% លើរថយន្ត និងឯកសារដែលត្រូវត្រៀម។'],
  b: [
   [['Why you should not wait', 'ហេតុអ្វីមិនគួរទុកយូរ'], [
    ['Buyer: until the card is in your name, you cannot prove that the vehicle is yours.', 'អ្នកទិញ៖ បើកាតគ្រីមិនទាន់ជាឈ្មោះអ្នក អ្នកពិបាកបញ្ជាក់ថាយានយន្តនោះជារបស់អ្នក។'],
    ['Seller: without a transfer the yearly road tax stays with you.', 'អ្នកលក់៖ បើមិនផ្ទេរឈ្មោះទេ ពន្ធផ្លូវប្រចាំឆ្នាំនៅតែលើអ្នក។'],
    ['Agree before paying who does the transfer and who pays for it.', 'មុនបង់ប្រាក់ ត្រូវព្រមព្រៀងគ្នាថាអ្នកណារត់ការ និងអ្នកណាចេញថ្លៃផ្ទេរឈ្មោះ។']]],
   [['Where to do it', 'ធ្វើនៅទីណា'], [
    ['Online at vehicle.mpwt.gov.kh, the system of the Ministry of Public Works and Transport.', 'តាមអនឡាញនៅ vehicle.mpwt.gov.kh ដែលជាប្រព័ន្ធរបស់ក្រសួងសាធារណការ និងដឹកជញ្ជូន។'],
    ['Or at one of the ministry’s service centres. The tax can be paid there at the same time.', 'ឬនៅមជ្ឈមណ្ឌលសេវារបស់ក្រសួង។ នៅទីនោះអាចបង់ពន្ធបានក្នុងពេលតែមួយ។'],
    ['In the provinces, ask at the provincial department of public works and transport.', 'នៅតាមខេត្ត សូមសួរមន្ទីរសាធារណការ និងដឹកជញ្ជូនខេត្ត។']]],
   [['Tax', 'ពន្ធ'], [
    ['Cars: transfer (stamp) tax is 4% of the vehicle’s value.', 'រថយន្ត៖ ពន្ធប្រថាប់ត្រាលើការផ្ទេរកម្មសិទ្ធិ គឺ ៤% នៃតម្លៃយានយន្ត។'],
    ['Motorbikes: the tax department lists a 2016 decision that exempts motorbike transfers. Ask whether it covers your engine size.', 'ម៉ូតូ៖ អគ្គនាយកដ្ឋានពន្ធដារមានសេចក្តីសម្រេចឆ្នាំ ២០១៦ លើកលែងពន្ធលើការផ្ទេរកម្មសិទ្ធិម៉ូតូ។ សូមសួរថាតើគ្របដណ្តប់លើទំហំស៊ីឡាំងម៉ូតូរបស់អ្នកឬទេ។'],
    ['Service fees are separate and can change, so ask for the total first.', 'ថ្លៃសេវាគិតដោយឡែក ហើយអាចប្រែប្រួល ដូច្នេះសូមសួរតម្លៃសរុបជាមុន។']]],
   [['What to prepare', 'អ្វីដែលត្រូវត្រៀម'], [
    ['The original vehicle card, and the ID cards of the seller and the buyer.', 'កាតគ្រីច្បាប់ដើម និងអត្តសញ្ញាណប័ណ្ណរបស់អ្នកលក់ និងអ្នកទិញ។'],
    ['A signed sale paper with the date, price, plate number and chassis number.', 'លិខិតទិញលក់មានហត្ថលេខា ដោយសរសេរថ្ងៃខែ តម្លៃ លេខស្លាក និងលេខតួ។'],
    ['The office may ask for more, so check its current list before you go.', 'ការិយាល័យអាចសុំឯកសារបន្ថែម ដូច្នេះសូមសួរបញ្ជីឯកសារចុងក្រោយមុនពេលទៅ។']]]],
  src: [['Ministry of Public Works and Transport – vehicle registration', 'https://mpwt.gov.kh/en/public-services/vehicle-registration'], ['General Department of Taxation – decisions (22 SSR, 2016)', 'https://www.tax.gov.kh/en/decision'], ['PwC Tax Summaries – Cambodia, stamp tax', 'https://taxsummaries.pwc.com/cambodia/corporate/other-taxes'], ['The Phnom Penh Post – ownership transfer centres', 'https://phnompenhpost.com/national/third-vehicle-ownership-transfer-centre-launched-capitals-mall'], ['JICA / MPWT – vehicle registration leaflet', 'https://www.jica.go.jp/project/cambodia/022/materials/ku57pq00003a1l7s-att/mvri_pamphlet_en.pdf']] },
{ s: 'renting-in-phnom-penh', c: 'property', post: 'Property', on: ['property'], to: ['/rent/property', '/rent/property/phnom-penh', '/rent/property/apartments', '/rent/property/condos', '/rent/property/rooms'],
  t: ['Renting a room, apartment or house in Phnom Penh', 'ការជួលបន្ទប់ អាផាតមិន ឬផ្ទះនៅភ្នំពេញ'],
  d: ['Deposit, electricity price, contract and what to check before you move in.', 'ប្រាក់កក់ តម្លៃភ្លើង កិច្ចសន្យា និងអ្វីដែលត្រូវពិនិត្យមុនពេលចូលនៅ។'],
  b: [
   [['Deposit', 'ប្រាក់កក់'], [
    ['Usually one or two months’ rent. There is no fixed amount, so you can negotiate.', 'ជាធម្មតាស្មើនឹងថ្លៃជួលមួយ ឬពីរខែ។ មិនមានចំនួនកំណត់ទេ ដូច្នេះអាចចរចាបាន។'],
    ['Pay it only after you have seen the place and met the owner or their agent.', 'បង់តែក្រោយពេលបានមើលកន្លែង និងបានជួបម្ចាស់ ឬភ្នាក់ងាររបស់គាត់។'],
    ['Get a receipt, and write in the contract when the deposit is returned.', 'ត្រូវយកបង្កាន់ដៃ ហើយសរសេរក្នុងកិច្ចសន្យាថាប្រាក់កក់សងវិញនៅពេលណា។']]],
   [['Costs on top of the rent', 'ចំណាយក្រៅពីថ្លៃជួល'], [
    ['Electricity: many apartments charge about 1,000 riel or $0.25 per kWh, more than the supplier’s own price. Ask first.', 'ភ្លើង៖ អាផាតមិនជាច្រើនគិតប្រហែល ១,០០០ រៀល ឬ $0.25 ក្នុងមួយគីឡូវ៉ាត់ម៉ោង ថ្លៃជាងតម្លៃរដ្ឋ។ សូមសួរជាមុន។'],
    ['Check that the place has its own meter and photograph the number on the first day.', 'ពិនិត្យថាមាននាឡិកាភ្លើងដាច់ដោយឡែក ហើយថតលេខនាឡិកានៅថ្ងៃដំបូង។'],
    ['Ask about water, rubbish, internet, parking and cleaning.', 'សួរអំពីថ្លៃទឹក សំរាម អ៊ីនធឺណិត ចំណតរថយន្ត និងសម្អាត។']]],
   [['Look at the place', 'ពេលទៅមើលកន្លែង'], [
    ['Go once in the day and once in the evening: noise, light and traffic change.', 'ទៅមើលម្តងពេលថ្ងៃ និងម្តងពេលល្ងាច ព្រោះសំឡេង ពន្លឺ និងចរាចរណ៍ខុសគ្នា។'],
    ['Ask the neighbours whether the street floods in the rainy season.', 'សួរអ្នកជិតខាងថាតើផ្លូវលិចទឹកនៅរដូវវស្សាឬទេ។'],
    ['Try the taps, the air con, the locks and the phone signal.', 'សាកក្បាលទឹក ម៉ាស៊ីនត្រជាក់ សោទ្វារ និងសេវាទូរស័ព្ទ។']]],
   [['The contract', 'កិច្ចសន្យាជួល'], [
    ['Write the rent, length, deposit, notice period and who repairs what.', 'សរសេរថ្លៃជួល រយៈពេល ប្រាក់កក់ ការជូនដំណឹងមុនចាកចេញ និងអ្នកណាជួសជុលអ្វី។'],
    ['If it is in two languages, make sure both say the same.', 'បើមានពីរភាសា ត្រូវប្រាកដថាខ្លឹមសារដូចគ្នា។'],
    ['Attach photos of the furniture and of any damage on the day you move in.', 'ភ្ជាប់រូបថតគ្រឿងសង្ហារិម និងកន្លែងខូចខាត នៅថ្ងៃចូលនៅ។']]]],
  src: [['Realestate.com.kh – rental guide Phnom Penh', 'https://www.realestate.com.kh/guides/expat-rental-guide-phnom-penh'], ['Knight Frank Cambodia – the lease agreement', 'https://www.knightfrank.com.kh/guides/renting-a-property-the-rental-lease-agreement']] },
{ s: 'can-foreigners-buy-property', c: 'property', post: 'Property', on: ['property'], to: ['/buy/property/condos', '/buy/property', '/buy/property/phnom-penh', '/rent/property'],
  t: ['Can foreigners buy property in Cambodia?', 'តើជនបរទេសអាចទិញអចលនទ្រព្យនៅកម្ពុជាបានទេ?'],
  d: ['Land no, condo yes: the ground-floor, 70% and 30 km rules, and what to check before paying.', 'ដីមិនបាន ខុនដូបាន៖ ច្បាប់ជាន់ផ្ទាល់ដី ៧០% និង ៣០ គីឡូម៉ែត្រ និងអ្វីដែលត្រូវពិនិត្យមុនបង់ប្រាក់។'],
  b: [
   [['The short answer', 'ចម្លើយខ្លី'], [
    ['Foreigners cannot own land in Cambodia.', 'ជនបរទេសមិនអាចមានកម្មសិទ្ធិលើដីនៅកម្ពុជាបានទេ។'],
    ['They can own a condo or another private unit in a registered co-owned building.', 'ប៉ុន្តែអាចមានកម្មសិទ្ធិលើខុនដូ ឬចំណែកឯកជនក្នុងអគារសហកម្មសិទ្ធិដែលបានចុះបញ្ជី។'],
    ['Houses and land plots can still be rented.', 'ចំណែកផ្ទះ និងដី នៅតែអាចជួលបាន។']]],
   [['Three limits for condos', 'លក្ខខណ្ឌបីសម្រាប់ខុនដូ'], [
    ['Not on the ground floor and not underground.', 'មិនមែនជាន់ផ្ទាល់ដី និងមិនមែនជាន់ក្រោមដី។'],
    ['Foreigners together can own at most 70% of the total area of the private units in one building.', 'ជនបរទេសទាំងអស់រួមគ្នា អាចកាន់កាប់មិនលើស ៧០% នៃផ្ទៃសរុបរបស់ចំណែកឯកជនក្នុងអគារមួយ។'],
    ['Not within 30 km of a land border, with some exceptions.', 'មិនស្ថិតក្នុងចម្ងាយ ៣០ គីឡូម៉ែត្រពីព្រំដែនគោក លើកលែងករណីខ្លះ។']]],
   [['Check before you pay', 'ពិនិត្យមុនពេលបង់ប្រាក់'], [
    ['Ask for the title of the unit itself, not only a contract with the builder.', 'សុំមើលប័ណ្ណកម្មសិទ្ធិរបស់បន្ទប់នោះផ្ទាល់ មិនមែនត្រឹមកិច្ចសន្យាជាមួយអ្នកសាងសង់ទេ។'],
    ['Ask how much of the foreign share is still free in the building.', 'សួរថាចំណែកសម្រាប់ជនបរទេសក្នុងអគារនៅសល់ប៉ុន្មាន។'],
    ['Transfer tax is normally 4% of the value. Agree in writing who pays it.', 'ពន្ធផ្ទេរកម្មសិទ្ធិជាធម្មតា ៤% នៃតម្លៃ។ ត្រូវសរសេរឱ្យច្បាស់ថាអ្នកណាបង់។']]],
   [['Be careful with', 'ត្រូវប្រយ័ត្ន'], [
    ['Buying land in a friend’s name: on paper the land belongs to the friend.', 'ការទិញដីដាក់ឈ្មោះមិត្តភក្តិ៖ តាមឯកសារ ដីនោះជារបស់មិត្តភក្តិ។'],
    ['Sellers who want a big deposit before showing the title.', 'អ្នកលក់ដែលសុំប្រាក់កក់ច្រើន មុនពេលបង្ហាញប័ណ្ណកម្មសិទ្ធិ។'],
    ['This is general information, not legal advice. Use a Cambodian lawyer before you sign.', 'នេះជាព័ត៌មានទូទៅ មិនមែនជាការប្រឹក្សាច្បាប់ទេ។ សូមពិគ្រោះមេធាវីកម្ពុជាមុនពេលចុះហត្ថលេខា។']]]],
  src: [['DFDL – foreign ownership and condominiums', 'https://www.dfdl.com/insights/legal-and-tax-updates/dfdl-cambodia-pointer-foreign-ownership-and/'], ['Knight Frank Cambodia – buying property', 'https://www.knightfrank.com.kh/guides/buying-property-in-cambodia'], ['PwC Tax Summaries – Cambodia, stamp tax', 'https://taxsummaries.pwc.com/cambodia/corporate/other-taxes']] },
{ s: 'check-a-used-iphone', c: 'phones', post: 'Phones', on: ['phones'], to: ['/buy/phones', '/buy/phones/apple', '/buy/phones/smartphones', '/sell/phones'],
  t: ['How to check a used iPhone before you buy', 'របៀបឆែក iPhone មួយទឹក មុនពេលទិញ'],
  d: ['iCloud lock, replaced parts, battery and SIM lock: a 10-minute check in front of the seller.', 'iCloud គ្រឿងដែលធ្លាប់ប្តូរ ថ្ម និងការជាប់សេវា៖ ឆែក ១០ នាទីនៅមុខអ្នកលក់។'],
  b: [
   [['1. iCloud lock', '១. ឆែក iCloud'], [
    ['If the screen says “iPhone Locked to Owner”, do not buy it unless the seller unlocks it in front of you.', 'បើអេក្រង់បង្ហាញ “iPhone Locked to Owner” កុំទិញ លុះត្រាតែអ្នកលក់ដោះនៅមុខអ្នក។'],
    ['Ask the seller to sign out of the Apple Account and erase the phone while you watch.', 'ឱ្យអ្នកលក់ចេញពី Apple Account និងលុបទិន្នន័យទូរស័ព្ទនៅមុខអ្នក។'],
    ['Then set it up with your own account before you pay.', 'បន្ទាប់មក បើកប្រើដោយគណនីរបស់អ្នកមុនពេលបង់ប្រាក់។']]],
   [['2. Parts and SIM', '២. គ្រឿងខាងក្នុង និងស៊ីម'], [
    ['Open Settings > General > About. On many models a repaired phone shows “Parts and Service History”.', 'ចូល Settings > General > About។ ម៉ូដែលជាច្រើនបង្ហាញ “Parts and Service History” បើធ្លាប់ជួសជុល។'],
    ['“Unknown Part” can mean a part that is not genuine. Ask for a lower price.', '“Unknown Part” អាចមានន័យថាគ្រឿងមិនមែនរបស់ Apple។ សូមតថ្លៃចុះ។'],
    ['“No SIM restrictions” on the same page means it works with every operator.', '“No SIM restrictions” នៅទំព័រដដែល មានន័យថាប្រើបានគ្រប់សេវាទូរស័ព្ទ។']]],
   [['3. Battery and screen', '៣. ថ្ម និងអេក្រង់'], [
    ['See the battery health in Settings > Battery. A low number means you will soon pay for a new one.', 'មើលសុខភាពថ្មនៅ Settings > Battery។ បើភាគរយទាប អ្នកនឹងត្រូវប្តូរថ្មឆាប់ៗ។'],
    ['Open a white picture and look for spots, lines and yellow edges.', 'បើករូបពណ៌ស ហើយរកមើលចំណុច ឆ្នូត និងគែមលឿង។'],
    ['Drag an app over the whole screen to find places that do not react.', 'អូសកម្មវិធីមួយពេញអេក្រង់ ដើម្បីរកកន្លែងដែលចុចមិនដើរ។']]],
   [['4. Quick test', '៤. សាកល្បងរហ័ស'], [
    ['Call someone with your own SIM. Test both speakers and the microphone.', 'ដាក់ស៊ីមរបស់អ្នក ហើយសាកខល។ សាកឧបាល័រ និងមីក្រូហ្វូន។'],
    ['Try Face ID or Touch ID, all cameras, Wi-Fi and charging.', 'សាក Face ID ឬ Touch ID កាមេរ៉ាទាំងអស់ Wi-Fi និងការសាកថ្ម។'],
    ['Keep the seller’s phone number and the ad until you are sure all is well.', 'រក្សាទុកលេខទូរស័ព្ទអ្នកលក់ និងការផ្សាយ រហូតដល់ប្រាកដថាគ្មានបញ្ហា។']]]],
  src: [['Apple Support – buying a pre-owned iPhone', 'https://support.apple.com/104999'], ['Apple Support – Activation Lock', 'https://support.apple.com/me-en/108794'], ['Apple Support – Parts and Service History', 'https://support.apple.com/en-ch/102658']] },
{ s: 'buy-a-used-laptop', c: 'phones', post: 'Electronics', on: ['electronics'], to: ['/buy/electronics/laptops', '/buy/electronics/computers', '/buy/electronics', '/sell/electronics'],
  t: ['How to buy a used laptop', 'របៀបទិញកុំព្យូទ័រយួរដៃមួយទឹក'],
  d: ['Which specs are enough, what to test in the shop and what warranty to ask for.', 'កម្លាំងម៉ាស៊ីនប៉ុនណាទើបគ្រប់គ្រាន់ ត្រូវសាកអ្វីខ្លះនៅហាង និងត្រូវសុំការធានាបែបណា។'],
  b: [
   [['Choose by your work', 'ជ្រើសតាមការប្រើប្រាស់'], [
    ['School, office and internet: 8 GB of memory and an SSD are enough.', 'រៀន ការងារការិយាល័យ និងអ៊ីនធឺណិត៖ RAM 8 GB និង SSD គឺគ្រប់គ្រាន់។'],
    ['Photo, video and design: 16 GB or more, and a good screen.', 'កាត់តរូបភាព វីដេអូ និងរចនា៖ RAM 16 GB ឡើងទៅ និងអេក្រង់ល្អ។'],
    ['“Core i7” alone says little. An old i7 can be slower than a new i5, so ask for the full model number.', '“Core i7” តែមួយមុខមិនទាន់ប្រាប់អ្វីទេ។ i7 ចាស់អាចយឺតជាង i5 ថ្មី ដូច្នេះសូមសួរលេខម៉ូដែលពេញ។']]],
   [['Check that it is what the ad says', 'ពិនិត្យថាត្រូវតាមការផ្សាយ'], [
    ['On Windows open Settings > System > About, on a Mac open About This Mac, and compare with the ad.', 'លើ Windows ចូល Settings > System > About លើ Mac ចូល About This Mac រួចប្រៀបធៀបនឹងការផ្សាយ។'],
    ['Make sure no company or school account is still on it.', 'ត្រូវប្រាកដថាមិនជាប់គណនីក្រុមហ៊ុន ឬសាលា។'],
    ['On a MacBook, the old owner must sign out of iCloud.', 'សម្រាប់ MacBook ម្ចាស់ចាស់ត្រូវចេញពី iCloud។']]],
   [['Test it for 15 minutes', 'សាក ១៥ នាទី'], [
    ['Press every key, and try each USB port, the camera, the sound and Wi-Fi.', 'ចុចគ្រាប់ចុចទាំងអស់ សាករន្ធ USB នីមួយៗ កាមេរ៉ា សំឡេង និង Wi-Fi។'],
    ['Unplug the charger. If the battery drops fast, count the price of a new one.', 'ដកឆ្នាំងសាកចេញ។ បើថ្មចុះលឿន សូមគិតថ្លៃថ្មថ្មីចូលក្នុងតម្លៃ។'],
    ['Play a long video and listen: a loud fan or a very hot case means trouble.', 'បើកវីដេអូវែងមួយ។ បើកង្ហារលឺខ្លាំង ឬម៉ាស៊ីនក្តៅខ្លាំង អាចមានបញ្ហា។']]],
   [['Price and warranty', 'តម្លៃ និងការធានា'], [
    ['Compare at least three ads with the same model number.', 'ប្រៀបធៀបយ៉ាងតិចបីការផ្សាយ ដែលមានលេខម៉ូដែលដូចគ្នា។'],
    ['From a shop, ask for a written warranty with the date and what it covers.', 'បើទិញពីហាង សូមសុំការធានាជាលាយលក្ខណ៍អក្សរ មានថ្ងៃខែ និងអ្វីដែលធានា។'],
    ['Check that the charger is included and fits the power the laptop needs.', 'ពិនិត្យថាមានឆ្នាំងសាកមកជាមួយ និងត្រូវកម្លាំងភ្លើងរបស់ម៉ាស៊ីន។']]]] },
{ s: 'find-a-job-in-cambodia', c: 'jobs', post: 'Jobs', on: ['jobs'], to: ['/jobs', '/jobs/phnom-penh', '/jobs/siem-reap', '/sell/jobs'],
  t: ['How to find a job in Cambodia', 'របៀបស្វែងរកការងារនៅកម្ពុជា'],
  d: ['Where to look, how to write a short CV, how to message an employer and what to ask.', 'រកនៅទីណា សរសេរប្រវត្តិរូបខ្លី ផ្ញើសារទៅនិយោជក និងសួរអ្វីខ្លះពេលសម្ភាស។'],
  b: [
   [['Where to look', 'រកនៅទីណា'], [
    ['Job ads on PHSAR.ASIA, company pages and Telegram groups.', 'ការផ្សាយការងារលើ PHSAR.ASIA ទំព័រក្រុមហ៊ុន និងក្រុម Telegram។'],
    ['The National Employment Agency (NEA) helps job seekers free of charge, online and in its job centres.', 'ទីភ្នាក់ងារជាតិមុខរបរ និងការងារ (NEA) ជួយអ្នករកការងារដោយឥតគិតថ្លៃ ទាំងអនឡាញ និងនៅមជ្ឈមណ្ឌលការងារ។'],
    ['Tell friends and family. Many jobs are filled before they are advertised.', 'ប្រាប់មិត្តភក្តិ និងក្រុមគ្រួសារ។ ការងារជាច្រើនបានមនុស្សមុនពេលផ្សាយ។']]],
   [['A CV of one page', 'ប្រវត្តិរូបមួយទំព័រ'], [
    ['Name, phone, Telegram, area where you live, then work and school, newest first.', 'ឈ្មោះ លេខទូរស័ព្ទ Telegram តំបន់ស្នាក់នៅ រួចបទពិសោធន៍ និងការសិក្សា ដោយដាក់ថ្មីបំផុតមុន។'],
    ['No experience? Write what you can do: languages, driving, computer, sales, cooking.', 'មិនទាន់មានបទពិសោធន៍? សរសេរអ្វីដែលអ្នកចេះ៖ ភាសា បើកបរ កុំព្យូទ័រ លក់ ធ្វើម្ហូប។'],
    ['Send it as a PDF, so it looks the same on every phone.', 'ផ្ញើជា PDF ដើម្បីឱ្យមើលឃើញដូចគ្នាលើគ្រប់ទូរស័ព្ទ។']]],
   [['The first message', 'សារដំបូង'], [
    ['Name the job, say in two sentences why you fit, and when you can start.', 'បញ្ជាក់មុខតំណែង ប្រាប់ពីរប្រយោគថាហេតុអ្វីអ្នកសម និងអាចចាប់ផ្តើមនៅពេលណា។'],
    ['Write politely and check your spelling. It is your first test.', 'សរសេរដោយគួរសម និងពិនិត្យអក្ខរាវិរុទ្ធ។ នេះជាការសាកល្បងដំបូង។'],
    ['No answer after three days? One friendly reminder is fine.', 'បីថ្ងៃហើយមិនទាន់ឆ្លើយ? អាចផ្ញើសាររំលឹកម្តងដោយគួរសម។']]],
   [['Ask before you say yes', 'សួរមុនពេលយល់ព្រម'], [
    ['Salary, pay day, working hours, days off and overtime.', 'ប្រាក់ខែ ថ្ងៃបើកប្រាក់ ម៉ោងធ្វើការ ថ្ងៃឈប់ និងម៉ោងបន្ថែម។'],
    ['How long the trial period is and how much is paid during it.', 'រយៈពេលសាកល្បងប៉ុន្មាន និងបានប្រាក់ប៉ុន្មានក្នុងពេលនោះ។'],
    ['Ask for a written contract and keep a copy.', 'សុំកិច្ចសន្យាជាលាយលក្ខណ៍អក្សរ ហើយរក្សាទុកមួយច្បាប់។']]]],
  src: [['National Employment Agency (NEA)', 'https://www.nea.gov.kh'], ['The Phnom Penh Post – NEA job services', 'https://phnompenhpost.com/national/nea-has-helped-5464-people-get-jobs']] },
{ s: 'spot-fake-job-offers', c: 'jobs', post: 'Jobs', on: ['jobs'], to: ['/jobs', '/jobs/phnom-penh', '/services', '/safety'],
  t: ['How to spot a fake job offer', 'របៀបសម្គាល់ការងារក្លែងក្លាយ'],
  d: ['Warning signs, how to check a recruiter, work abroad and the Labour Ministry hotline 1297.', 'សញ្ញាព្រមាន របៀបផ្ទៀងផ្ទាត់អ្នកជ្រើសរើស ការងារនៅបរទេស និងលេខទូរស័ព្ទក្រសួងការងារ 1297។'],
  b: [
   [['Warning signs', 'សញ្ញាព្រមាន'], [
    ['A very high salary for easy work, with no experience and no interview.', 'ប្រាក់ខែខ្ពស់ខ្លាំង ការងារស្រួល មិនបាច់មានបទពិសោធន៍ និងមិនបាច់សម្ភាស។'],
    ['You must pay first: for a uniform, training, papers or a “place”.', 'ត្រូវបង់ប្រាក់មុន៖ ថ្លៃឯកសណ្ឋាន វគ្គបណ្តុះបណ្តាល ឯកសារ ឬ “កក់កន្លែង”។'],
    ['They offer money to your family in advance, or push you to leave today.', 'គេផ្តល់ប្រាក់ឱ្យគ្រួសារអ្នកជាមុន ឬបង្ខំឱ្យចេញដំណើរថ្ងៃនេះ។']]],
   [['Check the employer', 'ផ្ទៀងផ្ទាត់និយោជក'], [
    ['Ask for the company name and address, and go there in the day, not alone.', 'សួរឈ្មោះ និងអាសយដ្ឋានក្រុមហ៊ុន ហើយទៅមើលពេលថ្ងៃ ដោយមានគ្នាទៅជាមួយ។'],
    ['Call the company on a number you found yourself, not the one in the message.', 'ខលទៅក្រុមហ៊ុនតាមលេខដែលអ្នករកឃើញខ្លួនឯង មិនមែនលេខក្នុងសារទេ។'],
    ['Never hand over your ID card or passport to be kept.', 'កុំប្រគល់អត្តសញ្ញាណប័ណ្ណ ឬលិខិតឆ្លងដែនឱ្យគេរក្សាទុក។']]],
   [['Work abroad', 'ការងារនៅបរទេស'], [
    ['Use only agencies on the Labour Ministry’s list of licensed recruiters.', 'ប្រើតែទីភ្នាក់ងារដែលមានក្នុងបញ្ជីអនុញ្ញាតរបស់ក្រសួងការងារ។'],
    ['In late 2026 the ministry warned about offers in Africa, Russia and Armenia: Cambodia had no agreement to send workers there.', 'នៅចុងឆ្នាំ ២០២៦ ក្រសួងបានព្រមានអំពីការងារនៅអាហ្វ្រិក រុស្ស៊ី និងអាមេនី ព្រោះកម្ពុជាមិនមានកិច្ចព្រមព្រៀងបញ្ជូនពលករទៅទីនោះទេ។'],
    ['Going “first as a tourist” to work later is a danger sign.', 'ការឱ្យទៅ “ជាទេសចរសិន” ចាំធ្វើការក្រោយ គឺជាសញ្ញាគ្រោះថ្នាក់។']]],
   [['If something is wrong', 'បើមានអ្វីមិនប្រក្រតី'], [
    ['Call the Labour Ministry hotline: 1297.', 'ខលទៅលេខទូរស័ព្ទបន្ទាន់របស់ក្រសួងការងារ៖ 1297។'],
    ['Keep the messages, phone numbers and payment slips as proof.', 'រក្សាទុកសារ លេខទូរស័ព្ទ និងបង្កាន់ដៃបង់ប្រាក់ជាភស្តុតាង។'],
    ['If the ad is on PHSAR.ASIA, press Report on the ad or write to us on Telegram.', 'បើការផ្សាយនៅលើ PHSAR.ASIA សូមចុចរាយការណ៍លើការផ្សាយ ឬសរសេរមកយើងតាម Telegram។']]]],
  src: [['The Star / ANN – list of licensed recruitment agencies (2 Dec 2026)', 'https://www.thestar.com.my/aseanplus/aseanplus-news/2026/12/02/cambodia-publishes-list-of-licensed-recruitment-agencies-amid-trafficking-warnings'], ['Cambodianess – warning on jobs in Africa and Russia (28 Nov 2026)', 'https://cambodianess.com/article/workers-warned-of-illegal-job-recruitment-in-africa'], ['Cambodianess – warning on jobs in Armenia', 'https://cambodianess.com/article/cambodia-warns-of-fake-job-offers-to-armenia-amid-recruitment-scam-fears']] },
{ s: 'sell-faster', c: 'selling', post: '', on: ['*sell'], to: ['/sell', '/sell/phones', '/sell/motorbikes', '/sell/cars', '/sell/property'],
  t: ['How to sell faster online', 'របៀបលក់ឱ្យលឿនតាមអនឡាញ'],
  d: ['Photos, price, text and quick answers: what makes buyers write to you.', 'រូបភាព តម្លៃ អត្ថបទ និងការឆ្លើយតបលឿន៖ អ្វីដែលធ្វើឱ្យអ្នកទិញផ្ញើសារមកអ្នក។'],
  b: [
   [['Photos', 'រូបភាព'], [
    ['Take them in daylight, clean the item first and keep the background empty.', 'ថតពេលមានពន្លឺថ្ងៃ សម្អាតទំនិញជាមុន និងកុំឱ្យមានរបស់រញ៉េរញ៉ៃនៅខាងក្រោយ។'],
    ['Show every side, the label or model number, and any scratch.', 'បង្ហាញគ្រប់ជ្រុង ស្លាក ឬលេខម៉ូដែល និងស្នាមឆ្កូត។'],
    ['You can add up to 10 photos. The first one decides whether people open the ad.', 'អាចដាក់បានរហូតដល់ ១០ រូប។ រូបទីមួយជាអ្នកសម្រេចថាគេចុចមើលឬអត់។']]],
   [['Price', 'តម្លៃ'], [
    ['Look at similar ads first and choose a price a buyer can say yes to.', 'មើលការផ្សាយស្រដៀងគ្នាជាមុន រួចដាក់តម្លៃដែលអ្នកទិញអាចទទួលយកបាន។'],
    ['Always write a price. Many buyers skip ads without one.', 'ត្រូវដាក់តម្លៃជានិច្ច។ អ្នកទិញច្រើនតែរំលងការផ្សាយដែលគ្មានតម្លៃ។'],
    ['Leave a little room, because most buyers will bargain.', 'ទុកចន្លោះបន្តិច ព្រោះអ្នកទិញភាគច្រើនតែងតថ្លៃ។']]],
   [['Title and text', 'ចំណងជើង និងអត្ថបទ'], [
    ['Title: brand, model, year or size. “Honda Dream 2023, one owner” beats “motorbike for sale”.', 'ចំណងជើង៖ ម៉ាក ម៉ូដែល ឆ្នាំ ឬទំហំ។ “Honda Dream 2023 ម្ចាស់ដើម” ល្អជាង “លក់ម៉ូតូ”។'],
    ['Say honestly what is broken. It saves both of you a trip.', 'ប្រាប់ត្រង់ៗថាខូចអ្វីខ្លះ។ វាសន្សំពេលទាំងអ្នក ទាំងអ្នកទិញ។'],
    ['Write in Khmer, and add English if foreigners may buy it.', 'សរសេរជាភាសាខ្មែរ ហើយបន្ថែមអង់គ្លេសបើជនបរទេសអាចទិញ។']]],
   [['Answer quickly', 'ឆ្លើយតបឱ្យលឿន'], [
    ['Connect Telegram, so messages reach your phone at once.', 'ភ្ជាប់ Telegram ដើម្បីឱ្យសារមកដល់ទូរស័ព្ទអ្នកភ្លាមៗ។'],
    ['Suggest a place and a time in your first answer.', 'ស្នើទីកន្លែង និងម៉ោងជួបនៅក្នុងចម្លើយដំបូង។'],
    ['Mark the ad as sold when it is gone. Buyers remember reliable sellers.', 'លក់រួច សូមដាក់ថា “លក់ហើយ”។ អ្នកទិញចងចាំអ្នកលក់ដែលទុកចិត្តបាន។']]]] },
{ s: 'avoid-online-scams', c: 'selling', post: '', on: ['*sell', 'phones'], to: ['/safety', '/support', '/shops', '/buy'],
  t: ['How to avoid scams when buying and selling online', 'របៀបការពារខ្លួនពីការឆបោកពេលទិញលក់អនឡាញ'],
  d: ['Fake payment slips, advance deposits, bank codes: the usual tricks and how to stop them.', 'វិក្កយបត្រក្លែងក្លាយ ប្រាក់កក់ជាមុន លេខកូដធនាគារ៖ ល្បិចដែលជួបញឹកញាប់ និងរបៀបការពារ។'],
  b: [
   [['When you buy', 'ពេលអ្នកទិញ'], [
    ['Do not send a deposit to someone you have not met, however good the price is.', 'កុំផ្ញើប្រាក់កក់ឱ្យមនុស្សដែលមិនទាន់ជួប ទោះបីតម្លៃថោកប៉ុណ្ណាក៏ដោយ។'],
    ['Ask for a new photo or a short video call with the item.', 'សុំរូបថតថ្មី ឬខលវីដេអូខ្លីឱ្យឃើញទំនិញ។'],
    ['A price far below all others is bait.', 'តម្លៃទាបជាងគេឆ្ងាយពេក ច្រើនតែជានុយ។']]],
   [['When you sell', 'ពេលអ្នកលក់'], [
    ['A screenshot is not money. Open your bank app and see the payment there before you hand over the item.', 'រូបថតអេក្រង់មិនមែនជាលុយទេ។ បើកកម្មវិធីធនាគាររបស់អ្នក ហើយមើលថាលុយចូលពិត មុនប្រគល់ទំនិញ។'],
    ['“I paid too much, send some back” is a well-known trick.', '“ខ្ញុំផ្ទេរលើស សូមផ្ញើមកវិញខ្លះ” គឺជាល្បិចដែលគេស្គាល់ច្រើន។'],
    ['Never tell anyone a code that arrives on your phone.', 'កុំប្រាប់លេខកូដដែលផ្ញើមកទូរស័ព្ទអ្នកដល់អ្នកណាឡើយ។']]],
   [['When you meet', 'ពេលជួបគ្នា'], [
    ['Choose a café, a mall or a shop, in daylight.', 'ជ្រើសហាងកាហ្វេ ផ្សារទំនើប ឬហាង នៅពេលថ្ងៃ។'],
    ['Bring a friend when the item is expensive.', 'បើទំនិញមានតម្លៃថ្លៃ សូមនាំមិត្តម្នាក់ទៅជាមួយ។'],
    ['Test first, pay after, and leave if you feel rushed.', 'សាកសិន បង់ក្រោយ ហើយចាកចេញបើគេប្រញាប់អ្នកខ្លាំង។']]],
   [['If it happened to you', 'បើអ្នកត្រូវគេបោក'], [
    ['Call your bank at once and ask whether the transfer can be stopped.', 'ខលទៅធនាគារភ្លាម ហើយសួរថាអាចបញ្ឈប់ការផ្ទេរប្រាក់បានទេ។'],
    ['Save the chat, the ad, the name and the account number, and go to the police.', 'រក្សាទុកសារ ការផ្សាយ ឈ្មោះ និងលេខគណនី ហើយទៅប្តឹងនគរបាល។'],
    ['Report the ad to us, so nobody else loses money.', 'រាយការណ៍ការផ្សាយមកយើង ដើម្បីកុំឱ្យអ្នកផ្សេងខាតប្រាក់ទៀត។']]]] },
{ s: 'buying-and-selling-in-phnom-penh', c: 'cities', post: '', city: 'Phnom Penh', on: ['@phnom-penh'], to: ['/buy/phnom-penh', '/rent/phnom-penh', '/sell/phnom-penh', '/jobs/phnom-penh', '/services/phnom-penh'],
  t: ['Buying and selling in Phnom Penh', 'ការទិញលក់នៅភ្នំពេញ'],
  d: ['Which market for what, where to meet, delivery in the city and renting by area.', 'ផ្សារណាលក់អ្វី ជួបគ្នានៅទីណា ការដឹកជញ្ជូនក្នុងក្រុង និងការជួលតាមតំបន់។'],
  b: [
   [['Markets worth knowing', 'ផ្សារដែលគួរស្គាល់'], [
    ['Central Market (Phsar Thmey): phones, watches, jewellery and clothes.', 'ផ្សារធំថ្មី៖ ទូរស័ព្ទ នាឡិកា គ្រឿងអលង្ការ និងសម្លៀកបំពាក់។'],
    ['Orussey and Olympic markets: clothes, cloth and household goods, often at wholesale prices.', 'ផ្សារអូរឫស្សី និងផ្សារអូឡាំពិក៖ សម្លៀកបំពាក់ ក្រណាត់ និងរបស់ប្រើក្នុងផ្ទះ ច្រើនតែតម្លៃបោះដុំ។'],
    ['Russian Market (Toul Tompoung): souvenirs, clothes and motorbike parts.', 'ផ្សារទួលទំពូង៖ វត្ថុអនុស្សាវរីយ៍ សម្លៀកបំពាក់ និងគ្រឿងបន្លាស់ម៉ូតូ។']]],
   [['Where to meet', 'ជួបគ្នានៅទីណា'], [
    ['A mall or a café halfway is easiest: guards, light and Wi-Fi to check the payment.', 'ផ្សារទំនើប ឬហាងកាហ្វេនៅកណ្តាលផ្លូវងាយបំផុត៖ មានសន្តិសុខ ពន្លឺ និង Wi-Fi សម្រាប់ឆែកលុយ។'],
    ['Avoid the rush hours in the morning and after work.', 'ចៀសវាងម៉ោងស្ទះចរាចរណ៍ពេលព្រឹក និងពេលចេញពីធ្វើការ។'],
    ['For furniture and big items, see them at the seller’s home with a friend.', 'សម្រាប់គ្រឿងសង្ហារិម និងរបស់ធំ សូមទៅមើលនៅផ្ទះអ្នកលក់ជាមួយមិត្តម្នាក់។']]],
   [['Delivery', 'ការដឹកជញ្ជូន'], [
    ['Small items go across the city the same day with a delivery rider.', 'ទំនិញតូចៗអាចផ្ញើក្នុងក្រុងបានក្នុងថ្ងៃតែមួយ តាមអ្នកដឹកជញ្ជូន។'],
    ['Agree first who pays the delivery, and whether the rider collects the money.', 'ព្រមព្រៀងមុនថាអ្នកណាចេញថ្លៃដឹក និងថាតើអ្នកដឹកប្រមូលប្រាក់ឱ្យឬទេ។'],
    ['For the provinces, use a bus or parcel company and keep the slip.', 'សម្រាប់ផ្ញើទៅខេត្ត សូមប្រើក្រុមហ៊ុនឡានក្រុង ឬក្រុមហ៊ុនដឹកបញ្ញើ ហើយរក្សាទុកបង្កាន់ដៃ។']]],
   [['Renting by area', 'ការជួលតាមតំបន់'], [
    ['BKK1 and Daun Penh: central, popular with foreigners, higher prices.', 'បឹងកេងកង ១ និងដូនពេញ៖ នៅកណ្តាលក្រុង ជនបរទេសចូលចិត្ត តម្លៃខ្ពស់ជាង។'],
    ['Toul Kork and Toul Tompoung: schools, cafés and quieter streets.', 'ទួលគោក និងទួលទំពូង៖ មានសាលារៀន ហាងកាហ្វេ និងផ្លូវស្ងាត់ជាង។'],
    ['Sen Sok, Chbar Ampov and Chroy Changvar: more space for the money, longer trips.', 'សែនសុខ ច្បារអំពៅ និងជ្រោយចង្វារ៖ បានទំហំធំជាងក្នុងតម្លៃដដែល ប៉ុន្តែធ្វើដំណើរឆ្ងាយជាង។']]]] },
{ s: 'buying-and-selling-in-siem-reap', c: 'cities', post: '', city: 'Siem Reap', on: ['@siem-reap'], to: ['/buy/siem-reap', '/rent/siem-reap', '/sell/siem-reap', '/jobs/siem-reap', '/services/siem-reap'],
  t: ['Buying and selling in Siem Reap', 'ការទិញលក់នៅសៀមរាប'],
  d: ['Local markets, second-hand goods, high and low season, and ordering from Phnom Penh.', 'ផ្សារក្នុងក្រុង ទំនិញមួយទឹក រដូវទេសចរ និងការកម្មង់ពីភ្នំពេញ។'],
  b: [
   [['Markets worth knowing', 'ផ្សារដែលគួរស្គាល់'], [
    ['Phsar Leu: the big market for locals – food, clothes and things for the home.', 'ផ្សារលើ៖ ផ្សារធំសម្រាប់អ្នកស្រុក មានម្ហូបអាហារ សម្លៀកបំពាក់ និងរបស់ប្រើក្នុងផ្ទះ។'],
    ['Old Market (Phsar Chas): food for locals, souvenirs for visitors.', 'ផ្សារចាស់៖ ម្ហូបអាហារសម្រាប់អ្នកស្រុក និងវត្ថុអនុស្សាវរីយ៍សម្រាប់ភ្ញៀវទេសចរ។'],
    ['Prices near Pub Street are for tourists. Walk a little further or look online first.', 'តម្លៃជិត Pub Street គឺសម្រាប់ទេសចរ។ សូមដើរឆ្ងាយបន្តិច ឬមើលតាមអនឡាញជាមុន។']]],
   [['Good second-hand finds', 'ទំនិញមួយទឹកដែលគួររក'], [
    ['Foreigners who leave sell motorbikes, bicycles, furniture and kitchen things.', 'ជនបរទេសដែលចាកចេញ តែងលក់ម៉ូតូ កង់ គ្រឿងសង្ហារិម និងប្រដាប់ផ្ទះបាយ។'],
    ['Hotels and restaurants that renovate sell beds, fridges and air cons.', 'សណ្ឋាគារ និងភោជនីយដ្ឋានដែលជួសជុលថ្មី លក់គ្រែ ទូទឹកកក និងម៉ាស៊ីនត្រជាក់។'],
    ['For a motorbike, check that the name on the card is the seller’s.', 'សម្រាប់ម៉ូតូ ត្រូវពិនិត្យថាឈ្មោះលើកាតគ្រីជាឈ្មោះអ្នកលក់។']]],
   [['Timing', 'ពេលវេលា'], [
    ['November to March is the visitor season: more jobs and more buyers.', 'ខែវិច្ឆិកា ដល់ខែមីនា ជារដូវទេសចរ៖ មានការងារ និងអ្នកទិញច្រើនជាង។'],
    ['In the quiet months it is easier to bargain on rent.', 'នៅខែស្ងាត់ ងាយតថ្លៃជួលជាង។'],
    ['Hotels look for staff before the season starts, so apply early.', 'សណ្ឋាគាររើសបុគ្គលិកមុនរដូវទេសចរ ដូច្នេះសូមដាក់ពាក្យឱ្យបានឆាប់។']]],
   [['Ordering from Phnom Penh', 'កម្មង់ពីភ្នំពេញ'], [
    ['There is more choice of phones, cars and electronics in Phnom Penh.', 'ទូរស័ព្ទ រថយន្ត និងអេឡិចត្រូនិច មានជម្រើសច្រើនជាងនៅភ្នំពេញ។'],
    ['Ask the seller to send it by a bus or parcel company and to photograph the slip.', 'ឱ្យអ្នកលក់ផ្ញើតាមក្រុមហ៊ុនឡានក្រុង ឬក្រុមហ៊ុនដឹកបញ្ញើ ហើយថតរូបបង្កាន់ដៃ។'],
    ['Choose payment on delivery when you do not know the seller.', 'បើមិនស្គាល់អ្នកលក់ សូមជ្រើសបង់ប្រាក់ពេលទទួលទំនិញ។']]]] }
];
const DATE = '2026-12-25';
module.exports = { CATS, GUIDES, DATE };
