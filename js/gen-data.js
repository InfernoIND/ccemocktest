/* જનરેટર માટેના તથ્ય-કોષ્ટકો (English / ગુજરાતી / સામાન્ય જ્ઞાન). t = મુશ્કેલી સ્તર 1-4, c = અર્થ-જૂથ (ખોટા વિકલ્પ માટે અલગ જૂથ વપરાય). */
(function (root) {
  'use strict';
  var GEP = root.GEP || (root.GEP = {});
  GEP.genData = {
    enSyn: [
      ['big', 'large', 1, 'Q'], ['happy', 'glad', 1, 'M'], ['quick', 'fast', 1, 'T'], ['begin', 'start', 1, 'T'], ['smart', 'clever', 1, 'C'], ['rich', 'wealthy', 1, 'W'],
      ['abundant', 'plentiful', 2, 'Q'], ['brave', 'courageous', 2, 'S'], ['abandon', 'forsake', 2, 'O'], ['candid', 'frank', 2, 'V'], ['diligent', 'hardworking', 2, 'S'],
      ['obstinate', 'stubborn', 2, 'S'], ['frugal', 'thrifty', 2, 'W'], ['tranquil', 'calm', 2, 'M'], ['eminent', 'distinguished', 2, 'W'],
      ['meticulous', 'careful', 3, 'C'], ['ephemeral', 'short-lived', 3, 'T'], ['benevolent', 'kind', 3, 'M'], ['lucid', 'clear', 3, 'C'], ['reticent', 'reserved', 3, 'V'],
      ['verbose', 'wordy', 3, 'V'], ['zealous', 'enthusiastic', 3, 'S'], ['prudent', 'cautious', 3, 'C'], ['mundane', 'ordinary', 3, 'O'], ['scarce', 'rare', 3, 'Q'],
      ['ubiquitous', 'omnipresent', 4, 'Q'], ['obsequious', 'servile', 4, 'W'], ['perfidious', 'treacherous', 4, 'W'], ['cogent', 'convincing', 4, 'V'], ['ostentatious', 'showy', 4, 'W'],
      ['ameliorate', 'improve', 4, 'O'], ['loquacious', 'talkative', 4, 'V'], ['recalcitrant', 'defiant', 4, 'S'], ['laconic', 'concise', 4, 'V'], ['ebullient', 'exuberant', 4, 'M']
    ],
    enAnt: [
      ['big', 'small', 1, 'Q'], ['happy', 'sad', 1, 'M'], ['quick', 'slow', 1, 'T'], ['begin', 'end', 1, 'T'], ['strong', 'weak', 1, 'S'], ['hot', 'cold', 1, 'O'],
      ['ancient', 'modern', 2, 'T'], ['victory', 'defeat', 2, 'O'], ['generous', 'stingy', 2, 'W'], ['accept', 'reject', 2, 'O'], ['expand', 'contract', 2, 'Q'],
      ['increase', 'decrease', 2, 'Q'], ['arrival', 'departure', 2, 'T'], ['transparent', 'opaque', 3, 'C'], ['optimist', 'pessimist', 3, 'M'], ['voluntary', 'compulsory', 3, 'S'],
      ['temporary', 'permanent', 3, 'T'], ['vague', 'precise', 3, 'C'], ['artificial', 'natural', 3, 'O'], ['praise', 'criticise', 3, 'V'],
      ['benevolent', 'malevolent', 4, 'M'], ['verbose', 'concise', 4, 'V'], ['scarce', 'abundant', 4, 'Q'], ['humble', 'arrogant', 4, 'S'], ['diligent', 'lazy', 4, 'S'],
      ['ephemeral', 'eternal', 4, 'T'], ['zenith', 'nadir', 4, 'Q'], ['hostile', 'friendly', 3, 'M'], ['prodigal', 'frugal', 4, 'W'], ['amateur', 'professional', 3, 'O']
    ],
    enOne: [
      ['A person who loves books', 'Bibliophile', 3], ['One who can speak two languages', 'Bilingual', 2], ['A person who cannot read or write', 'Illiterate', 1],
      ['Government by the people', 'Democracy', 1], ['A person who does not believe in God', 'Atheist', 2], ['Study of ancient things', 'Archaeology', 2],
      ['One who is present everywhere', 'Omnipresent', 3], ['A place where birds are kept', 'Aviary', 3], ['A person who walks in sleep', 'Somnambulist', 4],
      ['Fear of closed spaces', 'Claustrophobia', 3], ['A speech delivered without preparation', 'Extempore', 3], ['A person who looks on the bright side', 'Optimist', 2],
      ['That which cannot be avoided', 'Inevitable', 3], ['One who eats human flesh', 'Cannibal', 3], ['Murder of a king', 'Regicide', 4], ['A person who lives alone away from society', 'Recluse', 4],
      ['Something that cannot be read easily', 'Illegible', 3], ['A medicine that cures all diseases', 'Panacea', 4], ['Rule by a few people', 'Oligarchy', 4], ['A doctor who treats children', 'Pediatrician', 2],
      ['Lasting for a very short time', 'Ephemeral', 4], ['One who speaks little', 'Taciturn', 4], ['Study of birds', 'Ornithology', 3], ['Place where bread is made', 'Bakery', 1]
    ],
    enIdiom: [
      ['A piece of cake', 'Something very easy', 1], ['Once in a blue moon', 'Very rarely', 1], ['Break the ice', 'Start a conversation in a social setting', 2], ['Hit the nail on the head', 'Say exactly the right thing', 2],
      ['Under the weather', 'Feeling ill', 1], ['Spill the beans', 'Reveal a secret', 2], ['Cost an arm and a leg', 'Be very expensive', 1], ['Burn the midnight oil', 'Work late into the night', 2],
      ['Let the cat out of the bag', 'Reveal a secret by mistake', 3], ['Bite the bullet', 'Endure something painful bravely', 3], ['Beat around the bush', 'Avoid the main topic', 3],
      ['Call it a day', 'Stop working for the day', 2], ['Add insult to injury', 'Make a bad situation worse', 4], ['Cry over spilt milk', 'Regret something that cannot be changed', 4],
      ['A blessing in disguise', 'A good thing that seemed bad at first', 3], ['The last straw', 'The final problem that makes a situation unbearable', 4], ['Pull someone\'s leg', 'Tease someone jokingly', 2],
      ['Kill two birds with one stone', 'Achieve two things with one action', 2]
    ],
    enVerb: [['go', 'went', 'gone', 1], ['eat', 'ate', 'eaten', 1], ['write', 'wrote', 'written', 1], ['see', 'saw', 'seen', 1], ['take', 'took', 'taken', 1], ['give', 'gave', 'given', 1],
      ['begin', 'began', 'begun', 2], ['break', 'broke', 'broken', 2], ['choose', 'chose', 'chosen', 2], ['drive', 'drove', 'driven', 2], ['fly', 'flew', 'flown', 2], ['speak', 'spoke', 'spoken', 2],
      ['swim', 'swam', 'swum', 3], ['ring', 'rang', 'rung', 3], ['sing', 'sang', 'sung', 3], ['drink', 'drank', 'drunk', 3], ['wake', 'woke', 'woken', 3], ['freeze', 'froze', 'frozen', 3],
      ['bear', 'bore', 'borne', 4], ['bid', 'bade', 'bidden', 4], ['smite', 'smote', 'smitten', 4], ['shake', 'shook', 'shaken', 3], ['throw', 'threw', 'thrown', 2], ['know', 'knew', 'known', 2]],
    enSpell: ['necessary', 'separate', 'definitely', 'accommodate', 'occurrence', 'embarrass', 'privilege', 'government', 'environment', 'acquaintance', 'recommend', 'calendar', 'conscience', 'millennium',
      'rhythm', 'maintenance', 'committee', 'receive', 'believe', 'achievement', 'beginning', 'independent', 'tomorrow', 'address', 'library', 'February', 'schedule', 'successful', 'exaggerate', 'parallel'],
    // [वाक्य, સાચી preposition, tier]
    enPrep: [['He is good ___ mathematics.', 'at', 1], ['She is afraid ___ dogs.', 'of', 1], ['I prefer tea ___ coffee.', 'to', 2], ['He was accused ___ theft.', 'of', 2], ['She is fond ___ music.', 'of', 1],
      ['He is married ___ my cousin.', 'to', 2], ['The teacher congratulated him ___ his success.', 'on', 2], ['She has been living here ___ 2015.', 'since', 1], ['He has been ill ___ three days.', 'for', 1],
      ['The book is ___ the table.', 'on', 1], ['He died ___ cancer.', 'of', 3], ['She is senior ___ me.', 'to', 3], ['He is addicted ___ games.', 'to', 3], ['The cat jumped ___ the wall.', 'over', 2],
      ['I am looking forward ___ meeting you.', 'to', 3], ['He insisted ___ paying the bill.', 'on', 3], ['She is capable ___ doing it.', 'of', 3], ['The thief was caught ___ the police.', 'by', 1]],
    // subject-verb: [ખાલી વાક્ય, સાચો શબ્દ, ખોટા વિકલ્પો, tier]
    enSV: [['Each of the students ___ present.', 'is', ['are', 'were', 'have'], 2], ['Neither of the two answers ___ correct.', 'is', ['are', 'were', 'have'], 3], ['The police ___ arrived at the spot.', 'have', ['has', 'is', 'was'], 3],
      ['Mathematics ___ my favourite subject.', 'is', ['are', 'were', 'have'], 2], ['The news ___ true.', 'is', ['are', 'were', 'have'], 2], ['Scissors ___ on the table.', 'are', ['is', 'was', 'has'], 3],
      ['Everyone ___ invited to the function.', 'is', ['are', 'were', 'have'], 1], ['The number of students ___ increasing.', 'is', ['are', 'were', 'have'], 4], ['A number of students ___ absent today.', 'are', ['is', 'was', 'has'], 4],
      ['One of my friends ___ a doctor.', 'is', ['are', 'were', 'have'], 2], ['The boys ___ playing in the ground.', 'are', ['is', 'was', 'has'], 1], ['He ___ to school every day.', 'goes', ['go', 'going', 'gone'], 1],
      ['Either of the roads ___ fine.', 'is', ['are', 'were', 'have'], 3], ['Many a student ___ failed in this test.', 'has', ['have', 'are', 'were'], 4], ['The furniture ___ new.', 'is', ['are', 'were', 'have'], 3],
      ['Bread and butter ___ my usual breakfast.', 'is', ['are', 'were', 'have'], 4], ['Ten kilometres ___ a long distance.', 'is', ['are', 'were', 'have'], 4], ['I ___ finished my homework already.', 'have', ['has', 'is', 'was'], 1]],

    guSyn: [['પૃથ્વી', 'ધરા', 1], ['આકાશ', 'ગગન', 1], ['સૂર્ય', 'રવિ', 1], ['પાણી', 'જળ', 1], ['નદી', 'સરિતા', 2], ['વૃક્ષ', 'તરુ', 2], ['ફૂલ', 'પુષ્પ', 1], ['ઘર', 'ગૃહ', 1], ['માતા', 'જનની', 2],
      ['સમુદ્ર', 'સાગર', 1], ['પર્વત', 'ગિરિ', 2], ['હાથી', 'ગજ', 2], ['સિંહ', 'કેસરી', 3], ['અગ્નિ', 'અનલ', 3], ['પવન', 'વાયુ', 1], ['ચંદ્ર', 'શશી', 2], ['કમળ', 'પંકજ', 3], ['મિત્ર', 'સખા', 3], ['રાત્રિ', 'નિશા', 3], ['વાદળ', 'મેઘ', 2]],
    guAnt: [['દિવસ', 'રાત', 1], ['સુખ', 'દુઃખ', 1], ['ઉદય', 'અસ્ત', 2], ['સાચું', 'ખોટું', 1], ['મિત્ર', 'શત્રુ', 1], ['ગરમ', 'ઠંડું', 1], ['આરંભ', 'અંત', 2], ['જીત', 'હાર', 1], ['પ્રકાશ', 'અંધકાર', 2], ['ઉપર', 'નીચે', 1],
      ['નવું', 'જૂનું', 1], ['સ્વર્ગ', 'નરક', 2], ['ધનવાન', 'ગરીબ', 2], ['પ્રેમ', 'દ્વેષ', 3], ['સજ્જન', 'દુર્જન', 3], ['સંયોગ', 'વિયોગ', 4], ['આદર', 'અનાદર', 3], ['ઉત્કર્ષ', 'અપકર્ષ', 4], ['સ્થાવર', 'જંગમ', 4], ['ગુણ', 'અવગુણ', 2]],
    guOne: [['જેને કોઈ શત્રુ ન હોય', 'અજાતશત્રુ', 3], ['જે આકાશમાં ફરે', 'ખેચર', 3], ['જેને કોઈ ઉપમા ન આપી શકાય', 'અનુપમ', 3], ['જે બીજાનું ભલું કરે', 'પરોપકારી', 2], ['જેની કોઈ શરૂઆત ન હોય', 'અનાદિ', 3],
      ['જે પાણીમાં રહે', 'જલચર', 2], ['જે ઈશ્વરમાં માનતો ન હોય', 'નાસ્તિક', 2], ['જે ઈશ્વરમાં માને', 'આસ્તિક', 1], ['જેનો અંત ન હોય', 'અનંત', 2], ['જે જમીન પર ચાલે', 'ભૂચર', 4], ['જેને કદી હાર ન મળી હોય', 'અપરાજિત', 4], ['જેને પુત્ર ન હોય', 'નિઃસંતાન', 3]],
    guIdiom: [['આંખ આડા કાન કરવા', 'જાણી જોઈને અવગણવું', 2], ['કાગના ડોળે રાહ જોવી', 'આતુરતાથી રાહ જોવી', 2], ['અંગૂઠો બતાવવો', 'ના પાડી દેવી', 3], ['ઘી કેળાં', 'બધી રીતે લાભ થવો', 3], ['દિવસે તારા દેખાવા', 'ખૂબ મુશ્કેલી પડવી', 4], ['પેટ પર પાટું મારવું', 'રોજી છીનવી લેવી', 4], ['નાકનું ટેરવું ચડાવવું', 'અણગમો બતાવવો', 4], ['હવામાં કિલ્લા બાંધવા', 'ખ્યાલી પુલાવ પકાવવા', 3]],
    guMonths: ['ચૈત્ર', 'વૈશાખ', 'જેઠ', 'અષાઢ', 'શ્રાવણ', 'ભાદરવો', 'આસો', 'કારતક', 'માગશર', 'પોષ', 'મહા', 'ફાગણ'],

    capitals: [['ગુજરાત', 'ગાંધીનગર', 1], ['મહારાષ્ટ્ર', 'મુંબઈ', 1], ['રાજસ્થાન', 'જયપુર', 1], ['ઉત્તર પ્રદેશ', 'લખનૌ', 1], ['તમિલનાડુ', 'ચેન્નઈ', 1], ['પશ્ચિમ બંગાળ', 'કોલકાતા', 1],
      ['કર્ણાટક', 'બેંગલુરુ', 1], ['કેરળ', 'તિરુવનંતપુરમ', 2], ['મધ્ય પ્રદેશ', 'ભોપાલ', 2], ['બિહાર', 'પટણા', 2], ['ઓડિશા', 'ભુવનેશ્વર', 2], ['પંજાબ', 'ચંદીગઢ', 2], ['આસામ', 'દિસપુર', 3],
      ['ઝારખંડ', 'રાંચી', 2], ['છત્તીસગઢ', 'રાયપુર', 3], ['ઉત્તરાખંડ', 'દેહરાદૂન', 3], ['હિમાચલ પ્રદેશ', 'શિમલા', 2], ['હરિયાણા', 'ચંદીગઢ', 3], ['તેલંગાણા', 'હૈદરાબાદ', 2], ['ગોવા', 'પણજી', 2],
      ['સિક્કિમ', 'ગંગટોક', 3], ['મણિપુર', 'ઇમ્ફાલ', 3], ['મેઘાલય', 'શિલોંગ', 3], ['નાગાલેન્ડ', 'કોહિમા', 4], ['મિઝોરમ', 'આઇઝોલ', 4], ['ત્રિપુરા', 'અગરતલા', 4], ['અરુણાચલ પ્રદેશ', 'ઇટાનગર', 4]],
    authors: [['ગીતાંજલિ', 'રવીન્દ્રનાથ ટાગોર', 1], ['ડિસ્કવરી ઑફ ઇન્ડિયા', 'જવાહરલાલ નેહરુ', 1], ['વિંગ્સ ઑફ ફાયર', 'એ.પી.જે. અબ્દુલ કલામ', 1], ['ગોદાન', 'પ્રેમચંદ', 2], ['માલગુડી ડેઝ', 'આર.કે. નારાયણ', 2],
      ['સરસ્વતીચંદ્ર', 'ગોવર્ધનરામ ત્રિપાઠી', 2], ['મારી હકીકત', 'નર્મદ', 3], ['સત્યના પ્રયોગો', 'મહાત્મા ગાંધી', 1], ['માનવીની ભવાઈ', 'પન્નાલાલ પટેલ', 3], ['આનંદમઠ', 'બંકિમચંદ્ર ચટ્ટોપાધ્યાય', 3],
      ['અર્થશાસ્ત્ર', 'કૌટિલ્ય', 2], ['રાજતરંગિણી', 'કલ્હણ', 4], ['મેઘદૂત', 'કાલિદાસ', 3], ['સ્વામી અને મિત્રો', 'આર.કે. નારાયણ', 4]],
    articles: [['સમાનતાનો અધિકાર (કાયદા સમક્ષ સમાનતા)', 'અનુચ્છેદ ૧૪', 2], ['અસ્પૃશ્યતા નાબૂદી', 'અનુચ્છેદ ૧૭', 3], ['જીવન અને વ્યક્તિગત સ્વતંત્રતાનો અધિકાર', 'અનુચ્છેદ ૨૧', 2], ['શિક્ષણનો અધિકાર', 'અનુચ્છેદ ૨૧-ક', 3],
      ['બંધારણીય ઉપચારોનો અધિકાર', 'અનુચ્છેદ ૩૨', 2], ['૧૪ વર્ષથી નીચેના બાળકોને જોખમી કામે રોકવા પર પ્રતિબંધ', 'અનુચ્છેદ ૨૪', 4], ['રાષ્ટ્રપતિ શાસન', 'અનુચ્છેદ ૩૫૬', 3],
      ['બંધારણ સુધારાની પ્રક્રિયા', 'અનુચ્છેદ ૩૬૮', 3], ['ચૂંટણી પંચ', 'અનુચ્છેદ ૩૨૪', 3], ['નાણાં પંચ', 'અનુચ્છેદ ૨૮૦', 4], ['ભારતના મહાન્યાયવાદી', 'અનુચ્છેદ ૭૬', 4], ['નિયંત્રક અને મહાલેખા પરીક્ષક (CAG)', 'અનુચ્છેદ ૧૪૮', 4]],
    dams: [['સરદાર સરોવર', 'નર્મદા', 1], ['ઉકાઈ', 'તાપી', 1], ['ભાખરા', 'સતલજ', 2], ['હીરાકુંડ', 'મહાનદી', 2], ['મેટ્ટુર', 'કાવેરી', 2], ['નાગાર્જુન સાગર', 'કૃષ્ણા', 3], ['ધરોઈ', 'સાબરમતી', 3], ['તેહરી', 'ભાગીરથી', 3], ['કાકરાપાર', 'તાપી', 4], ['તુંગભદ્રા', 'તુંગભદ્રા', 4]],
    gujPlaces: [['રાણકી વાવ', 'પાટણ', 1], ['સૂર્યમંદિર (મોઢેરા)', 'મહેસાણા', 1], ['ધોળાવીરા', 'કચ્છ', 1], ['લોથલ', 'અમદાવાદ', 3], ['સ્ટેચ્યૂ ઑફ યુનિટી', 'નર્મદા', 1], ['સોમનાથ મંદિર', 'ગીર સોમનાથ', 1], ['દ્વારકાધીશ મંદિર', 'દેવભૂમિ દ્વારકા', 1],
      ['ચાંપાનેર-પાવાગઢ', 'પંચમહાલ', 2], ['અંબાજી મંદિર', 'બનાસકાંઠા', 2], ['કીર્તિ મંદિર', 'પોરબંદર', 2], ['અલંગ શિપ-બ્રેકિંગ યાર્ડ', 'ભાવનગર', 3], ['પોળોનું જંગલ', 'સાબરકાંઠા', 4], ['શામળાજી મંદિર', 'અરવલ્લી', 4], ['સાપુતારા', 'ડાંગ', 2]],
    symbols: [['સોનું', 'Au', 1], ['ચાંદી', 'Ag', 1], ['લોખંડ', 'Fe', 1], ['સોડિયમ', 'Na', 1], ['પોટેશિયમ', 'K', 2], ['સીસું', 'Pb', 2], ['પારો', 'Hg', 2], ['તાંબું', 'Cu', 1], ['કેલ્શિયમ', 'Ca', 2], ['ટીન (કલાઈ)', 'Sn', 3], ['ટંગસ્ટન', 'W', 4], ['એન્ટિમની', 'Sb', 4]],
    vitamins: [['વિટામિન A', 'રતાંધળાપણું', 1], ['વિટામિન B₁', 'બેરીબેરી', 2], ['વિટામિન C', 'સ્કર્વી', 1], ['વિટામિન D', 'સુકતાન (રિકેટ્સ)', 1], ['આયોડિન', 'ગૂમડું (ગોઇટર)', 3], ['વિટામિન B₁₂', 'પર્નિશિયસ એનિમિયા', 4], ['આયર્ન (લોહતત્ત્વ)', 'એનિમિયા', 2]],
    units: [['બળ', 'ન્યૂટન', 1], ['કાર્ય / ઊર્જા', 'જૂલ', 2], ['પાવર (કાર્યદર)', 'વૉટ', 1], ['દબાણ', 'પાસ્કલ', 3], ['વિદ્યુત અવરોધ', 'ઓહ્મ', 2], ['વિદ્યુત પ્રવાહ', 'એમ્પિયર', 1], ['આવૃત્તિ', 'હર્ટ્ઝ', 3], ['વિદ્યુત સ્થિતિમાન', 'વૉલ્ટ', 2]],
    // [પ્રશ્ન, જવાબ, વર્ગ(cat), tier]; વિકલ્પો એ જ વર્ગના બીજા જવાબોમાંથી
    qa: [
      ['ભારતના પ્રથમ વડાપ્રધાન કોણ હતા?', 'જવાહરલાલ નેહરુ', 'p', 1], ['ભારતના પ્રથમ રાષ્ટ્રપતિ કોણ હતા?', 'ડૉ. રાજેન્દ્ર પ્રસાદ', 'p', 1], ['બંધારણની મુસદ્દા સમિતિના અધ્યક્ષ કોણ હતા?', 'ડૉ. બી.આર. આંબેડકર', 'p', 1],
      ['ગુજરાતના પ્રથમ મુખ્યમંત્રી કોણ હતા?', 'જીવરાજ મહેતા', 'p', 2], ['ગુજરાતના પ્રથમ રાજ્યપાલ કોણ હતા?', 'મહેંદી નવાઝ જંગ', 'p', 4], ['સરદાર પટેલનો જન્મ ક્યાં થયો હતો?', 'નડિયાદ', 'l', 2], ['મહાત્મા ગાંધીનો જન્મ ક્યાં થયો હતો?', 'પોરબંદર', 'l', 1],
      ['બારડોલી સત્યાગ્રહનું નેતૃત્વ કોણે કર્યું હતું?', 'સરદાર વલ્લભભાઈ પટેલ', 'p', 2], ['"ગુજરાતનો નાથ" નવલકથાના લેખક કોણ છે?', 'કનૈયાલાલ મુનશી', 'p', 3], ['"વૈષ્ણવ જન તો" ભજન કોણે લખ્યું?', 'નરસિંહ મહેતા', 'p', 1],
      ['દાંડીકૂચ કયા વર્ષે થઈ હતી?', '૧૯૩૦', 'y', 1], ['પ્લાસીનું યુદ્ધ કયા વર્ષે થયું હતું?', '૧૭૫૭', 'y', 2], ['પાણીપતનું પ્રથમ યુદ્ધ કયા વર્ષે થયું હતું?', '૧૫૨૬', 'y', 2], ['ભારત છોડો આંદોલન કયા વર્ષે શરૂ થયું?', '૧૯૪૨', 'y', 1],
      ['જલિયાંવાલા બાગ હત્યાકાંડ કયા વર્ષે થયો?', '૧૯૧૯', 'y', 2], ['ગુજરાત રાજ્યની સ્થાપના કયા વર્ષે થઈ?', '૧૯૬૦', 'y', 1], ['ભારતીય રાષ્ટ્રીય કૉંગ્રેસની સ્થાપના કયા વર્ષે થઈ?', '૧૮૮૫', 'y', 2],
      ['બંગાળના ભાગલા કયા વર્ષે થયા?', '૧૯૦૫', 'y', 3], ['માહિતી અધિકાર કાયદો (RTI) કયા વર્ષે બન્યો?', '૨૦૦૫', 'y', 3], ['ચંપારણ સત્યાગ્રહ કયા વર્ષે થયો?', '૧૯૧૭', 'y', 3], ['અસહકાર આંદોલન કયા વર્ષે શરૂ થયું?', '૧૯૨૦', 'y', 3], ['ભારતનું બંધારણ કયા વર્ષે અમલમાં આવ્યું?', '૧૯૫૦', 'y', 1],
      ['ભારતના બંધારણમાં કેટલી અનુસૂચિઓ છે?', '૧૨', 'n', 3], ['રાષ્ટ્રપતિ બનવા માટે લઘુતમ ઉંમર કેટલી છે?', '૩૫ વર્ષ', 'n', 2], ['લોકસભાના સભ્ય બનવા માટે લઘુતમ ઉંમર કેટલી છે?', '૨૫ વર્ષ', 'n', 2], ['રાજ્યસભાના સભ્ય બનવા માટે લઘુતમ ઉંમર કેટલી છે?', '૩૦ વર્ષ', 'n', 3],
      ['ગુજરાત વિધાનસભામાં કુલ કેટલી બેઠકો છે?', '૧૮૨', 'n', 1], ['ગુજરાતમાંથી લોકસભામાં કેટલા સભ્યો ચૂંટાય છે?', '૨૬', 'n', 2], ['ગુજરાતમાંથી રાજ્યસભામાં કેટલા સભ્યો જાય છે?', '૧૧', 'n', 4], ['સ્ટેચ્યૂ ઑફ યુનિટીની ઊંચાઈ કેટલી છે?', '૧૮૨ મીટર', 'n', 2],
      ['ભારતના બંધારણમાં મૂળભૂત અધિકારો કેટલા છે?', '૬', 'n', 2], ['નાણાં પંચની રચના કેટલા વર્ષે થાય છે?', '૫ વર્ષ', 'n', 3], ['સર્વોચ્ચ અદાલતના ન્યાયાધીશ કેટલી ઉંમરે નિવૃત્ત થાય છે?', '૬૫ વર્ષ', 'n', 3], ['ઉચ્ચ અદાલતના ન્યાયાધીશ કેટલી ઉંમરે નિવૃત્ત થાય છે?', '૬૨ વર્ષ', 'n', 4],
      ['ગુજરાતનું રાજ્ય પક્ષી કયું છે?', 'સુરખાબ (ગ્રેટર ફ્લેમિંગો)', 'a', 3], ['ગુજરાતનું રાજ્ય પ્રાણી કયું છે?', 'એશિયાઈ સિંહ', 'a', 1], ['ગુજરાતનું રાજ્ય ફૂલ કયું છે?', 'ગલગોટા (હજારીગલ)', 'a', 3], ['ગુજરાતનું રાજ્ય વૃક્ષ કયું છે?', 'વડ', 'a', 3],
      ['ભારતનું રાષ્ટ્રીય પ્રાણી કયું છે?', 'વાઘ', 'a', 1], ['ભારતનું રાષ્ટ્રીય પક્ષી કયું છે?', 'મોર', 'a', 1], ['ભારતનું રાષ્ટ્રીય ફૂલ કયું છે?', 'કમળ', 'a', 1], ['ભારતીય રિઝર્વ બેંકનું મુખ્ય મથક ક્યાં આવેલું છે?', 'મુંબઈ', 'l', 2],
      ['ક્ષેત્રફળની દૃષ્ટિએ ભારતનું સૌથી મોટું રાજ્ય કયું છે?', 'રાજસ્થાન', 'l', 1], ['ક્ષેત્રફળની દૃષ્ટિએ ભારતનું સૌથી નાનું રાજ્ય કયું છે?', 'ગોવા', 'l', 2], ['ક્ષેત્રફળની દૃષ્ટિએ ગુજરાતનો સૌથી મોટો જિલ્લો કયો છે?', 'કચ્છ', 'l', 1],
      ['ગુજરાત હાઈકોર્ટ ક્યાં આવેલી છે?', 'અમદાવાદ', 'l', 2], ['ગાંધીનગર પહેલાં ગુજરાતની રાજધાની કઈ હતી?', 'અમદાવાદ', 'l', 2], ['કંડલા બંદર કયા જિલ્લામાં છે?', 'કચ્છ', 'l', 3], ['ખારાઘોડા શેના ઉત્પાદન માટે જાણીતું છે?', 'મીઠું', 'o', 4, ['કપાસ', 'મગફળી', 'તમાકુ']],
      ['ભારતનો પ્રથમ ઉપગ્રહ કયો હતો?', 'આર્યભટ્ટ', 'o', 2, ['ભાસ્કર', 'રોહિણી', 'ઇન્સેટ-૧એ']], ['ગુજરાતમાં ગીર અભયારણ્ય શેના માટે પ્રખ્યાત છે?', 'એશિયાઈ સિંહ', 'a', 1], ['ગુજરાતની સરહદે કયું રાજ્ય આવેલું નથી?', 'હરિયાણા', 'o', 3, ['રાજસ્થાન', 'મધ્ય પ્રદેશ', 'મહારાષ્ટ્ર']]
    ],
    countries: [['જાપાન', 'ટોક્યો', 1], ['ફ્રાન્સ', 'પૅરિસ', 1], ['ચીન', 'બેઇજિંગ', 1], ['રશિયા', 'મૉસ્કો', 1], ['ઑસ્ટ્રેલિયા', 'કેનબેરા', 2], ['કેનેડા', 'ઓટાવા', 2], ['ઇજિપ્ત', 'કેરો', 2], ['બ્રાઝિલ', 'બ્રાસિલિયા', 3], ['સ્વિટ્ઝરલૅન્ડ', 'બર્ન', 4], ['નેપાળ', 'કાઠમંડુ', 2], ['શ્રીલંકા', 'શ્રી જયવર્ધનપુરા કોટ્ટે', 4], ['તુર્કી', 'અંકારા', 4]]
  };
})(typeof window !== 'undefined' ? window : globalThis);
