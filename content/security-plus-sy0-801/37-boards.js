/* =====================================================================
   TASK BOARDS (performance-based questions), Security+ SY0-801
   Row: [what the player reads, right answer, why]. steps: [[step, why, label?]] in the right order.
   Every answer of a board can be offered for its other rows, so each row must fit exactly one of them.
   Keep the ids: best scores are saved by id.
   ===================================================================== */
(function(){
const c=t=>`<code>${t}</code>`,KNOW="Know",HAVE="Have",ARE="Are";
EXAM.sims=[

/* ---------- 1.0 General security concepts ---------- */
{id:"ctypes",obj:"1.1",title:"Control Types",n:6,desc:"Name the type of 6 security controls.",inst:"Pick the type of each control.",
 note:"Ask what it does to the attack. Before: preventive or deterring. During: detective. After: corrective. In place of something better: compensating. By telling people: directive.",pairs:[
 ["The firewall blocks Telnet from outside","Preventive","It stops the attack before it happens."],
 ["Only approved programs can start on the PC","Preventive","Malware that isn't on the list never runs."],
 ["A sign says that the building is watched","Deterring","It doesn't stop anyone, but it makes them think twice."],
 ["The IDS raises an alert about a port scan","Detective","It notices the attack and leaves the traffic alone. An IPS would be preventive."],
 ["An auditor reads the sign-in logs every month","Detective","It finds what has already happened."],
 ["A server is restored from backup after ransomware","Corrective","It repairs the damage."],
 ["An old application can't use MFA, so its logs are read every day","Compensating","It stands in for the control that isn't possible."],
 ["A policy tells everyone to lock the screen","Directive","It tells people what to do. Nothing forces them."]]},

{id:"ccats",obj:"1.1",title:"Control Categories",n:7,desc:"Sort 7 controls into the four categories.",inst:"Sort each control by its category.",
 note:"Technical: a system does it. Managerial: it's decided and planned. Operational: people do it. Physical: you can touch it.",pairs:[
 ["Encryption on the laptops","Technical","A system does the work, not a person."],
 ["A firewall between two zones","Technical","Hardware or software enforces the rule."],
 ["Antivirus that scans in real time","Technical","It works without anybody watching."],
 ["The yearly risk assessment by management","Managerial","Weighing risks is a decision of management."],
 ["The information security policy","Managerial","Management writes it, and it's valid for everyone."],
 ["The training course about phishing","Operational","People carry it out, and it changes what people do."],
 ["The steps the team follows for every change","Operational","A procedure lives through the people who follow it."],
 ["A fence with bollards","Physical","It stops cars, not packets."],
 ["The lock on the server rack","Physical","It protects the place."]]},

{id:"cia",obj:"1.1",title:"The Big Principles",n:6,desc:"Match 6 situations to CIA, AAA and their friends.",inst:"Pick the principle behind each situation.",pairs:[
 ["Only the payroll team can read the salaries","Confidentiality","Encryption and permissions keep secrets."],
 ["A hash shows that the file wasn't changed","Integrity","The data is still what it was."],
 ["A second power supply keeps the server running","Availability","The data is there when it's needed."],
 ["A user proves who they are with a passkey","Authentication","The first A: who are you?"],
 ["The signed-in user may read the folder, but not change it","Authorization","The second A: what may you do?"],
 ["The log shows who opened the file, and when","Accounting","The third A: what did you do?"],
 ["Nobody can deny later that they signed the contract","Non-repudiation","A digital signature needs a private key that only one person has."],
 ["Sitting in the office earns no extra rights","Zero Trust","Every request is checked, wherever it comes from."],
 ["If one layer fails, the next one still holds","Defense in depth","A firewall, MFA, EDR and training together."]]},

{id:"change",obj:"1.2",title:"A Secure Change",desc:"Put the 7 stages of a change in order.",inst:"A new version of the VPN gateway has to go live. Put the stages in order.",
 note:"Security has a word at every stage: before the change in the analysis, during it by doing only what was approved, and after it by checking the controls.",steps:[
 ["Write the request with the reason, the scope and an owner","Somebody has to answer for the change."],
 ["Analyze the impact on systems, users and security rules","Which allow lists change? What restarts? Who can't work?"],
 ["Review the test results and the backout plan","The board wants to see both before it decides."],
 ["Get the approval of the change advisory board","Before this point, nothing in production may be touched."],
 ["Make the change in the maintenance window","Only the approved steps. Anything else needs a new request."],
 ["Check that the service and its security controls work","A gateway that runs without its firewall rules isn't finished."],
 ["Update the diagrams, the procedures and version control","An old diagram leads the next person astray."]]},

{id:"chterms",obj:"1.2",title:"The Words of Change Management",n:6,desc:"Match 6 situations to a change term.",inst:"Pick the term each situation is about.",pairs:[
 ["The tested way back if the change goes wrong","Backout plan","Write down the trigger as well: when do we turn back?"],
 ["Saturday, 10 p.m. to 2 a.m., when the service may be down","Maintenance window","If the time isn't enough, turn back early."],
 ["The one person who answers for the change","Owner","Without one, open questions stay open."],
 ["The people who have to hear about it before it happens","Stakeholders","Users, support, neighbors of the system."],
 ["Nobody knew that the web shop needs this old library","Dependency","The impact analysis should have found it."],
 ["Every version of the configuration can be compared and brought back","Version control","You see who changed which line, and when."],
 ["A monthly patch that always follows the same approved steps","SOP","A standard operating procedure doesn't go to the board every time."],
 ["Going back would do more harm, so the team repairs the fault in place","Fail forward","The exception, not the plan."],
 ["The new server is up, but the firewall still knows only the old address","Allow list update","Changes break security rules, and security rules break changes."]]},

{id:"crypto",obj:"1.3",title:"Pick the Crypto Tool",n:6,desc:"Choose the right cryptography for 6 jobs.",inst:"Pick what does each job BEST.",pairs:[
 ["Encrypt 2 TB quickly with one shared key","AES","Symmetric encryption is fast. The hard part is to share the key safely."],
 ["Agree on a secret key over an open network","Diffie-Hellman","Both sides calculate the same key without ever sending it."],
 ["Check whether a download was changed","SHA-256","A hash is a fingerprint. MD5 and SHA-1 are broken."],
 ["Prove who wrote a message, and that nobody changed it","Digital signature","The hash of the message, signed with the sender's private key."],
 ["Two users with the same password must not have the same hash","Salting","A random value is added to each password first. Rainbow tables become useless."],
 ["Make every guess at a stolen password hash slow","Key stretching","bcrypt, PBKDF2 or Argon2 repeat the work thousands of times."],
 ["Hide a message inside a photo","Steganography","It hides, but it doesn't encrypt."],
 ["Keep the disk key of a laptop in a chip on its board","TPM","It gives out the key only if the PC starts unchanged."],
 ["Create and guard the keys of a whole company in one hardened device","HSM","A hardware security module. Keys never leave it in the clear."],
 ["A trusted party keeps a copy of the keys, in case they get lost","Key escrow","Useful, but the copy has to be protected just as well."]]},

{id:"whichkey",obj:"1.3",title:"Which Key?",n:6,desc:"Find the right key in 6 steps between Ann and Bob.",inst:"Ann and Bob each have a key pair. Pick the key that is used in each step.",
 note:"Secrets: lock with the public key of the reader. Signatures: sign with your own private key. A private key never leaves its owner.",pairs:[
 ["Ann encrypts a message that only Bob may read","Bob's public key","Everyone may have this key, but only Bob can open what it locks."],
 ["Bob opens Ann's encrypted message","Bob's private key","Only Bob has it."],
 ["Ann signs her message","Ann's private key","Nobody else could have made this signature."],
 ["Bob checks Ann's signature","Ann's public key","If it fits, the message is from Ann and unchanged."],
 ["Bob encrypts an answer that only Ann may read","Ann's public key","Always the public key of the reader."],
 ["Ann opens Bob's encrypted answer","Ann's private key","Only Ann has it."],
 ["Bob signs his answer","Bob's private key","You sign with what only you have."],
 ["Ann checks Bob's signature","Bob's public key","Anyone can check it, nobody can forge it."]]},

{id:"csr",obj:"1.3",title:"Get a Certificate",desc:"Put the 6 steps from the key pair to HTTPS in order.",inst:"The new web shop needs a certificate from a public CA. Put the steps in order.",
 note:"The private key is made on the server and stays there. The CA only ever sees the public key.",steps:[
 ["Create a key pair on the server","If someone else makes the key for you, they know it."],
 ["Create the CSR with the public key and the name of the site","Certificate signing request. The private key isn't in it."],
 ["Send the CSR to the certificate authority","It may travel in the open, because it holds no secret."],
 ["Prove that you control the domain","For example with a DNS record that the CA asks for."],
 ["Install the signed certificate with the intermediate","Without the intermediate, some browsers can't build the chain to the root."],
 ["Put the expiry date into the monitoring","An expired certificate is one of the most common outages."]]},

/* ---------- 2.0 Threats, vulnerabilities and attacks ---------- */
{id:"intel",obj:"2.1",title:"Threat Intelligence Terms",n:6,desc:"Match 6 descriptions to a term.",inst:"Pick the term each description fits.",pairs:[
 ["The public number of one known vulnerability","CVE","CVE, a year and a number. Everybody means the same hole."],
 ["A score from 0 to 10 for how bad it is","CVSS","9.0 and more is critical."],
 ["The general kind of a weakness, such as missing input checks","CWE","Common Weakness Enumeration. One kind, thousands of CVEs."],
 ["The US database that adds scores and details to the entries","NVD","National Vulnerability Database."],
 ["News, forums, job offers and other public sources","OSINT","Open-source intelligence. Attackers use it too."],
 ["Banks warn each other about new attacks","ISAC","Information Sharing and Analysis Center, one for each industry."],
 ["A file hash or an address that is known from an attack","Indicator of compromise","Feed it into the SIEM and the EDR."],
 ["A knowledge base of the tactics and techniques of attackers","MITRE ATT&CK","Techniques change more slowly than addresses, so this knowledge lasts."]]},

{id:"killchain",obj:"2.1",title:"The Cyber Kill Chain",kind:"order",desc:"Put the 7 stages of an attack in order.",inst:"Put this attack in order. The rows name the stages.",
 note:"The earlier you break the chain, the cheaper it is. After the last stage, only the incident response plan helps.",steps:[
 ["The attacker collects names and mail addresses from the website","Break it: publish less.","Reconnaissance"],
 ["They build a document that uses a hole in the office program","You can't see this stage, because it happens on their side.","Weaponization"],
 ["The document arrives in the accounting team's mailbox","Break it: mail filter, sandbox, training.","Delivery"],
 ["Someone opens it, and the hole is used","Break it: patches, macros turned off.","Exploitation"],
 ["A back door settles on the PC","Break it: EDR, allow lists, no admin rights.","Installation"],
 ["The PC calls the attacker's server and waits for orders","Break it: outbound filter, DNS filter.","Command and control"],
 ["The customer data is copied out","Break it: segmentation, DLP. It's late now.","Actions on objectives"]]},

{id:"actors",obj:"2.2",title:"Threat Actors",n:6,desc:"Name the actor behind 6 attacks.",inst:"Pick the actor MOST likely behind each story.",pairs:[
 ["A hospital's files are encrypted, and a group wants cryptocurrency","Organized crime","It's a business. They even have a help desk for paying."],
 ["A company's website shows a political message","Hacktivist","They want to be seen."],
 ["Years of quiet access to the research of a defense contractor","Nation-state","Money, patience and skill: an advanced persistent threat."],
 ["A teenager aims a downloaded tool at the school's website","Unskilled attacker","The tool does the work. It's still a real outage."],
 ["An engineer copies the source code on their last day","Insider","Access was given, not stolen."],
 ["The plans of a new product turn up at a rival company","Competitor","Intellectual property is worth more than the PC it was on."],
 ["An administrator deletes the wrong firewall rules","Accidental insider","No bad intent, but the damage is the same."]]},

{id:"motives",obj:"2.2",title:"What Do They Want?",n:6,desc:"Find the motive in 6 attacks.",inst:"Pick the motive that BEST explains each attack.",pairs:[
 ["Card numbers are stolen and sold","Financial gain","The most common motive of all."],
 ["The plans of a jet engine are copied, and nothing is damaged","Espionage","Whoever steals secrets wants to stay unseen."],
 ["A fired administrator deletes the backups","Revenge","That's why access ends before the talk with HR does."],
 ["A mining company's website is flooded on the day of a protest","Political beliefs","The date and the target tell the story."],
 ["A nickname and a screenshot appear in a forum an hour after the attack","Notoriety","Fame among other attackers."],
 ["The power grid of a city is switched off","Fear and chaos","Nothing is stolen. The outage is the goal."]]},

{id:"vectors",obj:"2.3",title:"How Did They Get In?",n:6,desc:"Name the way in for 6 attacks.",inst:"Pick the threat vector in each story.",pairs:[
 ["The update of an accounting program infects all its customers","Supply chain","One supplier opens many doors."],
 ["Port 3389 is open to the internet, and the password is weak","Exposed remote access","Put it behind a VPN with MFA."],
 ["The website of a golf club infects visitors, and most of them work at one company","Watering hole","The attacker waits where the victims go anyway."],
 ["The attacker uses only PowerShell and tools that Windows brings along","Living off the land","There's no malware file to find. Watch the behavior."],
 ["A stick labeled \"Salaries 2027\" lies in the parking lot","Removable media","Curiosity does the rest."],
 ["A spreadsheet asks the user to turn on macros","Malicious attachment","Block macros in files from the internet."],
 ["The first step was a camera with its default password","IoT device","Put cameras in their own network segment."],
 ["A page wants you to prove that you're human by pasting a command","Fake CAPTCHA","The user runs the malware on their own."],
 ["A poster with a QR code leads to a false sign-in page","Quishing","The phone often is outside the company's filters."],
 ["An add-on reads every page the user opens","Malicious browser extension","Allow only extensions that were checked."]]},

{id:"vulns",obj:"2.4",title:"Name the Weakness",n:6,desc:"Match 6 findings to a type of vulnerability.",inst:"Pick the vulnerability each finding describes.",pairs:[
 ["The maker stopped all updates two years ago","End of life","Replace it, or isolate it."],
 ["The patch came out in March, and nobody has installed it","Unpatched system","The easiest hole to close, and the one used most."],
 ["The sales team bought an online tool without telling IT","Shadow IT","Nobody protects what nobody knows."],
 ["The file is swapped between the check and the use","Race condition","Time-of-check to time-of-use, TOCTOU."],
 ["The key for the cloud is written in the source code","Hardcoded secret","Anyone who can read the code has the key. Use a vault."],
 ["The storage with the backups can be read by everyone","Misconfiguration","Nothing is broken. The setting is wrong."],
 ["Code in a virtual machine reaches the host","VM escape","Rare, but then every machine on the host is lost."],
 ["Forgotten virtual machines have been running for years","VM sprawl","Each one is a door that nobody watches."],
 ["The website still accepts SSL 3.0","Weak cryptography","Attackers push the connection down to the weakest version."]]},

{id:"malware",obj:"2.5",title:"Malware Types",n:6,desc:"Match 6 descriptions to a type of malware.",inst:"Pick the malware each description fits.",pairs:[
 ["It encrypts the files and demands money","Ransomware","Often the data is stolen first, to press harder."],
 ["A free tool also opens a back door","Trojan","It needs a user who installs it."],
 ["It spreads from server to server without any help","Worm","It uses a hole in a network service."],
 ["It hangs on to a program and spreads when somebody starts it","Virus","It needs a host file and a person."],
 ["Every key you press is sent to a stranger","Keylogger","It can be software or a small plug."],
 ["The payroll data is deleted on the day one name leaves the staff list","Logic bomb","It waits for a condition."],
 ["It runs in memory through PowerShell and leaves no file","Fileless malware","Take a memory dump before you turn the PC off."],
 ["It hides itself from the operating system and the antivirus","Rootkit","Don't trust what the infected system tells you."],
 ["It quietly reports which pages you visit","Spyware","It wants to know you, not to harm the PC."],
 ["It fills the screen with advertising","Adware","Unwanted, and often a sign of more."]]},

{id:"iocs",obj:"2.5",title:"Indicators of Compromise",n:6,desc:"Name 6 signs of an attack.",inst:"Pick the indicator each observation shows.",pairs:[
 ["A user signs in from Chicago, and ten minutes later from Warsaw","Impossible travel","A VPN can cause it too, so ask the user."],
 ["The same account works on three PCs at the same time","Concurrent sessions","Shared, or stolen."],
 ["The Security log starts again, with event 1102 as its first line","Log manipulation","Somebody has cleared it. Logs on another server would have survived."],
 ["An unknown process keeps the CPU at 100% all night","Resource consumption","Typical for cryptominers."],
 ["Forty accounts are locked within two minutes","Account lockouts","Somebody is guessing passwords."],
 ["A file has the same SHA-256 as a sample from a threat feed","Known hash","One changed byte would give another hash."],
 ["A system file was changed in the minute the attack began","Timestamp","Timestamps can be forged, so compare several."],
 ["A PC sends the same small packet to one address every 60 seconds","Beaconing","Malware reports to its command server."]]},

{id:"credattack",obj:"2.5",title:"Attacks on Sign-Ins",n:6,desc:"Name 6 attacks on accounts.",inst:"Pick the attack each story describes.",
 note:"Look at the numbers: one account and many passwords is brute force, many accounts and one password is spraying, many pairs from a leak is stuffing.",pairs:[
 ["900 passwords are tried on one account","Brute force","The lockout stops it."],
 ["One common password is tried on 900 accounts","Password spraying","Each account has only one failure, so no lockout triggers."],
 ["Names and passwords from another website's leak are tried here","Credential stuffing","It works because people use passwords twice."],
 ["The phone shows one sign-in request after the other, until the user taps Yes","MFA fatigue","Number matching helps, and so do passkeys."],
 ["The victim's phone number suddenly belongs to another card","SIM swapping","Codes by text message now go to the attacker."],
 ["A stolen cookie opens the mailbox without any password","Session theft","Sign out all sessions. A new password alone isn't enough."],
 ["The error message says \"this user doesn't exist\"","User enumeration","Attackers collect valid names. Use the same message for both cases."],
 ["A recorded sign-in is sent again later","Replay attack","Time stamps and one-time values stop it."]]},

{id:"netattack",obj:"2.5",title:"Attacks on the Network",n:6,desc:"Name 6 network attacks.",inst:"Pick the attack each story describes.",pairs:[
 ["Thousands of devices flood the website","DDoS","Filter it at the provider or with a cloud service."],
 ["The DNS server hands out a wrong address for the bank","DNS poisoning","DNSSEC signs the answers."],
 ["Someone sits between the user and the website and reads along","On-path attack","A certificate warning is often the only sign."],
 ["Both sides are pushed to use an old version of TLS","Downgrade attack","Turn the old versions off."],
 ["An access point with the company's name stands in the café next door","Evil twin","802.1X with certificates checks the network as well."],
 ["A second server hands out addresses, with itself as the gateway","Rogue DHCP server","DHCP snooping on the switches stops it."],
 ["Someone records the traffic of an open Wi-Fi","Sniffing","Encryption makes the recording worthless."],
 ["Packets carry the address of a server they didn't come from","Spoofing","Filter wrong source addresses at the edge."]]},

{id:"applog",obj:"2.5",title:"Read the Web Server Log",n:6,desc:"Recognize 6 attacks in log lines.",inst:"These lines are from the log of a web application. Pick the attack in each one.",pairs:[
 [c("GET /item?id=7' OR '1'='1"),"SQL injection","The quote ends the value, and the rest becomes part of the query."],
 [c("GET /download?file=../../../etc/passwd"),"Directory traversal","../ climbs up the folders, out of the website."],
 [c("POST /comment text=&lt;script&gt;steal()&lt;/script&gt;"),"Cross-site scripting","The script would run in the browser of everyone who reads the comment."],
 [c("GET /ping?host=10.0.0.5;cat /etc/shadow"),"Command injection","The semicolon starts a second command on the server."],
 [c("POST /login name=AAAAAAAA… (9,000 bytes)"),"Buffer overflow","More data than the field has room for, to overwrite the memory behind it."],
 [c("GET /preview?url=http://169.254.169.254/"),"Server-side request forgery","The server is asked to fetch the cloud's internal metadata for the attacker."],
 [c("POST /transfer?to=9931 Referer: free-games.example"),"Cross-site request forgery","The user was signed in at the bank, and a foreign page sent the order."]]},

{id:"social",obj:"2.5",title:"Social Engineering",n:6,desc:"Name 6 tricks on people.",inst:"Pick the trick in each story.",pairs:[
 ["A text message about a parcel, with a link","Smishing","Phishing by SMS."],
 ["A call from \"the bank\" that asks for a code","Vishing","Phishing by voice."],
 ["A message to the chief executive about a lawsuit","Whaling","Aimed at the top."],
 ["A message to one engineer that names their real project","Spear phishing","Research makes it believable."],
 ["In a video call, the boss looks and sounds real, but isn't","Deepfake","Agree on a second way to confirm payments."],
 ["Someone in a courier's uniform wants to be let in","Impersonation","A uniform isn't a badge."],
 ["The supplier's real mailbox sends a new bank account","Business email compromise","Call the number you've always used."],
 ["The link leads to examp1e.com, with the digit one","Typosquatting","Read the address slowly, from the right."],
 ["Someone follows an employee through the badge door","Tailgating","An access control vestibule stops it."],
 ["Someone reads the password over your shoulder","Shoulder surfing","Use a privacy filter, or a passkey."]]},

{id:"aithreat",obj:"2.6",title:"AI Threats",n:6,desc:"Name 6 risks of AI systems.",inst:"Pick the threat in each story.",pairs:[
 ["Hidden text on a web page tells the assistant to send out the user's files","Prompt injection","The model can't tell data from orders."],
 ["Wrong labels are slipped into the training data","Poisoning","The model learns what the attacker wants."],
 ["A user plays a role game until the chatbot forgets its rules","Jailbreaking","The user attacks the safety rules, not the server."],
 ["The model cites a law that doesn't exist","Hallucination","It sounds sure. Check it at the source."],
 ["Staff paste customer records into a public chatbot","Data loss","What leaves the company can't be called back."],
 ["A slightly changed file gets past an AI-based virus scanner","Evasion","The input was made to be judged wrongly."],
 ["The model rates applicants from one town lower","Bias","The training data was one-sided."]]},

{id:"aicontrol",obj:"2.6",title:"Keep the AI in Check",n:6,desc:"Choose the control for 6 AI risks.",inst:"Pick the BEST control for each risk.",pairs:[
 ["Card numbers must not be typed into a chatbot","DLP","It stops the text before it leaves the browser."],
 ["An agent wants to send money","Human approval","Let a person confirm every step that can't be undone."],
 ["An agent that only answers questions could also delete files","Least privilege","Give it read access, and nothing more."],
 ["The answer might contain secrets or harmful code","Output filtering","Check it before the user or another program gets it."],
 ["Nobody knows what the agent did last night","Logging","Record prompts, tools and results."],
 ["Staff don't know which AI tools they may use","Acceptable use policy","Name the approved tools and the forbidden data."],
 ["The training data comes from an unknown website","Data provenance checks","Know where data comes from, and whether it was changed."]]},

/* ---------- 3.0 Security architecture ---------- */
{id:"arch",obj:"3.1",title:"Architecture Models",n:6,desc:"Match 6 descriptions to an architecture.",inst:"Pick the model each description fits.",pairs:[
 ["Code runs when it's called, and you never see a server","Serverless","No patches for you, but the permissions of each function are yours."],
 ["One application made of many small services that talk over APIs","Microservices","Every connection between them needs authentication."],
 ["Templates describe the whole network, and a tool builds it","Infrastructure as code","One mistake in the template is a mistake everywhere, so scan it first."],
 ["A network without any connection to another one","Air gap","USB sticks are now the main risk."],
 ["Pumps and valves are watched and controlled from one room","SCADA","Safety and availability come first. Patches are hard, so isolate it."],
 ["Part in your own data center, part at a cloud provider","Hybrid cloud","Two worlds, and the connection between them has to be secured."],
 ["Three hospitals share one cloud","Community cloud","They share the same needs and the same rules."],
 ["The company uses two cloud providers at once","Multicloud","No dependence on one, but twice the settings to get right."],
 ["Applications share one kernel, but don't see each other's files","Containers","Lighter than virtual machines, but a hole in the kernel hits all of them."]]},

{id:"shared",obj:"3.1",title:"Whose Job Is It?",n:8,desc:"Split 8 tasks between you and the cloud provider.",inst:"Your company uses cloud services. Who is responsible for each task?",
 note:"Data, accounts and permissions are yours in every model. Buildings and hardware are never yours. The line moves only in the middle.",pairs:[
 ["IaaS: patch the operating system of your virtual server","Customer","From the operating system up, it's yours."],
 ["IaaS: patch the hypervisor","Provider","You can't even see it."],
 ["IaaS: set the firewall rules of your virtual network","Customer","The provider offers the firewall. You write the rules."],
 ["IaaS: lock the data center","Provider","You will never enter it."],
 ["PaaS: patch the operating system under your application","Provider","That's what you pay for."],
 ["PaaS: close a hole in your own code","Customer","Nobody else knows your code."],
 ["PaaS: replace a broken disk","Provider","Hardware is always the provider's job."],
 ["SaaS: update the application","Provider","You get the new version without doing anything."],
 ["SaaS: decide who may see which data","Customer","Permissions are yours in every model."],
 ["SaaS: turn on MFA for your users","Customer","The switch is there, but you have to use it."]]},

{id:"zones",obj:"3.2",kind:"place",title:"Build a Secure Network",desc:"Place 6 security devices on a network map.",inst:"The map has six empty spots. Put the right device in each one.",more:["Honeypot"],
 note:"Follow the path an attacker would take: edge firewall, screened subnet, internal firewall. Behind it, the valuable things are in zones of their own.",pairs:[
 ["The first door between the internet and the company","Edge firewall","It lets in only what is published and denies the rest."],
 ["Reads every web request before the web server gets it","WAF","A web application firewall sees SQL injection, a port filter doesn't."],
 ["Takes the mail from outside before the internal mail server does","Email gateway","Spam and malware stay outside."],
 ["Gets a copy of the traffic and raises alerts","IDS sensor","It hangs on a mirror port. If it fails, nothing stops."],
 ["In the restricted zone, and only the web server may ask it","Database server","One rule in the internal firewall opens one port for one server."],
 ["The only way for administrators to the servers","Jump server","All admin sessions pass here, with MFA and a recording."]],
 map:{w:100,h:112,boxes:[[4,34,92,24,3],[4,84,42,26,3],[54,84,42,26,3]],
  links:[[50,8,50,72],[50,45,20,45],[50,45,80,45],[50,72,25,94],[50,72,75,94],[50,72,86,72]],
  nodes:[[50,6,"Internet"],[50,45,"Screened subnet"],[50,72,"Internal firewall"],[25,106,"Restricted zone"],[75,106,"Management zone"]],
  slots:{"The first door between the internet and the company":[50,21],"Reads every web request before the web server gets it":[19,45],"Takes the mail from outside before the internal mail server does":[81,45],"Gets a copy of the traffic and raises alerts":[84,72],"In the restricted zone, and only the web server may ask it":[25,94],"The only way for administrators to the servers":[75,94]}}},

{id:"secproto",obj:"3.2",title:"Secure Replacements",n:6,desc:"Replace 6 insecure protocols.",inst:"Pick the secure replacement for each protocol.",pairs:[
 ["Telnet to manage a router","SSH","TCP 22. Telnet sends the password in the clear."],
 ["FTP for the nightly files","SFTP","It runs inside SSH, on TCP 22. FTPS is FTP with TLS."],
 ["HTTP for the customer portal","HTTPS","HTTP inside TLS, on TCP 443."],
 ["SNMPv2c with a community string","SNMPv3","It has users, signatures and encryption."],
 ["LDAP queries that anyone can read","LDAPS","LDAP inside TLS, on TCP 636."],
 ["POP3 to fetch mail","POP3S","TCP 995 in place of 110."],
 ["IMAP to read mail on several devices","IMAPS","TCP 993 in place of 143."],
 ["Log messages over UDP 514","Syslog over TLS","TCP 6514. Nothing gets lost, and nobody reads along."],
 ["Phone calls over RTP","SRTP","The voice packets are encrypted."]]},

{id:"failmode",obj:"3.2",title:"Fail Open or Fail Closed?",n:6,desc:"Decide what 6 controls should do when they break.",inst:"What should each control do when it fails?",
 note:"Ask what is worse: that someone gets in, or that nobody gets through. Human life always comes first.",pairs:[
 ["The emergency exit in a fire","Fail open","People have to get out, whatever else happens."],
 ["The door of the server room when its card reader dies","Fail closed","A guard with a key can open it."],
 ["The firewall in front of secret research data","Fail closed","Better no access than access for everyone."],
 ["The inline IPS of an emergency call center, where calls must always get through","Fail open","Unchecked traffic is the smaller evil here."],
 ["The payment page, where the contract forbids any payment without a fraud check","Fail closed","If the check is down, the payments have to wait."],
 ["The sign-in server of an online bank can't check the second factor","Fail closed","Without the check, a stolen password would be enough."],
 ["The web filter of a school, where lessons must go on","Fail open","The school has decided that access matters more."]]},

{id:"datasec",obj:"3.3",title:"Protect the Data",n:6,desc:"Match 6 descriptions to a protection method.",inst:"Pick the method each description fits.",pairs:[
 ["The support agent sees only the last four digits","Masking","The full number is still in the database."],
 ["The shop keeps a random value, and the card number lies in a vault elsewhere","Tokenization","A stolen token is worthless."],
 ["Names and birthdays are removed before researchers get the records","Deidentification","Nobody can tell whose record it is."],
 ["A fingerprint of fixed length shows whether anything was changed","Hashing","There is no way back from the hash to the data."],
 ["With the right key, the text can be read again","Encryption","Lose the key, and you lose the data."],
 ["The files open only while the tablet is inside the hospital","Geofencing","The place becomes part of the permission."],
 ["The names in the program code are replaced by nonsense","Obfuscation","Harder to read, but not protected."],
 ["The key of an old cloud disk is destroyed, and with it everything on the disk","Crypto-shredding","The best way when you can't touch the disk."]]},

{id:"datastate",obj:"3.3",title:"At Rest, in Transit, in Use",n:7,desc:"Sort 7 examples by the state of the data.",inst:"Sort each example by the state of its data.",
 note:"At rest: encrypt the disk or the file. In transit: TLS or a VPN. In use: the hardest one, because the program has to read it.",pairs:[
 ["A database file on a disk","At rest","Disk or database encryption protects it."],
 ["A backup tape in a safe","At rest","Encrypt it all the same. Tapes get lost."],
 ["Files on a lost laptop that's switched off","At rest","The case for full disk encryption."],
 ["An email between two mail servers","In transit","TLS protects the way, not the mailbox."],
 ["A form that is sent over HTTPS","In transit","It's encrypted from the browser to the server."],
 ["A video call","In transit","The data is on the move all the time."],
 ["Card numbers in the memory of the till","In use","Malware reads them there, before they're encrypted."],
 ["A spreadsheet that is being calculated","In use","The program needs it in the clear."],
 ["A password while the program checks it","In use","A secure enclave can protect such moments."]]},

{id:"recovery",obj:"3.4",title:"Resilience and Recovery",n:6,desc:"Match 6 descriptions to a term.",inst:"Pick the term each description fits.",pairs:[
 ["The shop may be down for two hours at most","RTO","Recovery time objective: how long?"],
 ["At most 15 minutes of orders may be lost","RPO","Recovery point objective: how much data? It decides how often you back up."],
 ["A repair takes four hours on average","MTTR","Mean time to repair."],
 ["The server fails once in three years on average","MTBF","Mean time between failures."],
 ["A second data center with current data, ready within minutes","Hot site","The fastest and the most expensive."],
 ["The hardware is there, but the data has to be restored first","Warm site","It takes hours to days, because only the data is missing."],
 ["An empty room with power and cooling","Cold site","Cheap, but it takes weeks."],
 ["Ransomware can't change these copies for 30 days","Immutable backup","Not even an administrator can delete them."],
 ["The requests are spread over four web servers","Load balancing","If one fails, three go on."],
 ["Two firewalls in a row, from two makers","Platform diversity","One hole doesn't open both."]]},

{id:"drtest",obj:"3.4",title:"Test the Recovery Plan",desc:"Put 4 kinds of tests in order, from talk to reality.",inst:"Put the tests in order, from the least risk for production to the most.",
 note:"A company starts with the talk and works its way up. Each test finds faults that the one before can't.",steps:[
 ["Tabletop exercise: the team talks through a disaster","Costs an afternoon and finds missing phone numbers."],
 ["Simulation: the team acts it out with test systems","Everyone has to do their part, but nothing real is touched."],
 ["Parallel processing: the recovery site runs next to production","Real data at the second site, and production goes on."],
 ["Failover test: production really moves to the recovery site","The only full proof, and the only one that can cause an outage."]]},

/* ---------- 4.0 Security operations ---------- */
{id:"email",obj:"4.1",title:"Email Security",n:6,desc:"Match 6 needs to an email control.",inst:"Pick the control for each need.",pairs:[
 ["Say which servers may send mail for our domain","SPF","A TXT record in DNS with the allowed addresses."],
 ["The mail server signs every message, and the key is in DNS","DKIM","Any change on the way breaks the signature."],
 ["Tell others what to do with mail that fails the checks","DMARC","none only watches, quarantine sorts out, reject refuses."],
 ["Show our verified logo next to genuine mail","BIMI","It works only if DMARC is enforced."],
 ["Nobody may send a list of card numbers outside","DLP","Data loss prevention reads outgoing mail."],
 ["Open attachments in a safe place before they're delivered","Sandboxing","Malware shows itself there."],
 ["One person sends another a message that only the two can read","S/MIME","Encrypted from person to person, with certificates."]]},

{id:"mailrec",obj:"4.1",title:"Read the Mail Records",n:6,desc:"Explain 6 parts of SPF, DKIM and DMARC records.",inst:"These parts are in the DNS records of a mail domain. Pick what each one does.",pairs:[
 [c("ip4:203.0.113.10"),"Lets one address send mail","The company's own mail server."],
 [c("include:mail.vendor.example"),"Lets a provider's servers send mail","For example the newsletter service. Forget it, and the newsletter ends up as spam."],
 [c("-all"),"Makes all other senders fail","~all would be a soft fail: suspicious, but accepted."],
 [c("selector1._domainkey"),"Shows where the DKIM key is","The receiver reads the public key there."],
 [c("p=none"),"Only watches and reports","The first step, until all your own senders pass."],
 [c("p=quarantine"),"Puts failing mail into spam","The step in the middle."],
 [c("p=reject"),"Refuses failing mail","The goal of every DMARC project."],
 [c("rua=mailto:dmarc@example.com"),"Names the address for the reports","They show who sends in your name."]]},

{id:"mitigate",obj:"4.1",title:"Pick the Mitigation",n:6,desc:"Choose the control for 6 problems.",inst:"Pick the control that BEST answers each problem.",pairs:[
 ["Attackers try SQL injection on the web shop","WAF","It understands web requests, not only ports."],
 ["Strange behavior on a laptop must be seen and the laptop isolated","EDR","Endpoint detection and response."],
 ["A PC without patches must not get into the network","NAC","It checks the device before the port opens."],
 ["Only approved programs may start on the till","Allow list","Everything else is blocked, even new malware."],
 ["A fake server should attract attackers","Honeypot","Nobody has a reason to touch it, so every visit is an alarm."],
 ["A fake password lies in a document and raises an alarm when it's used","Honeytoken","Cheap, and with almost no false alarms."],
 ["Known attacks must be stopped while they pass through","IPS","It sits in the path. An IDS only watches."],
 ["An attacker on one PC must not reach the servers","Segmentation","It limits the damage."],
 ["One address sends 500 requests per second","Rate limiting","Slows down floods and password guessing."],
 ["New servers still have default passwords and services nobody uses","Hardening","Follow a baseline for every new system."]]},

{id:"aclflow",obj:"4.1",title:"Allowed or Denied?",desc:"Follow 6 connections through a firewall. New rules every time.",inst:"",
 note:"Start at rule 1 for every connection and stop at the first line where protocol, source, destination and port all fit.",
 pairs:[
 ["Protocol, source, destination and port all fit","This rule decides","The firewall stops reading here."],
 ["Only the port is different","Read the next rule","One field that doesn't fit is enough to skip a rule."],
 ["The rule says ip and the packet is TCP","The protocol fits","ip covers TCP, UDP and ICMP."],
 ["The rule has no port","Every port fits","Without \"eq\" the port doesn't matter."],
 ["No rule fits","Denied","Every access list ends with an implicit deny."]],
 build(){return fwFlowSet("This access list protects the server subnet. The first match wins. For each connection, pick the result and the rule that decides it.")}},

{id:"asset",obj:"4.2",title:"The Life of a Laptop",desc:"Put the 6 stages of an asset in order.",inst:"The company needs new laptops. Put the stages of their life in order.",
 note:"Every stage has a security task. Most data leaks with old devices happen in the last one.",steps:[
 ["Plan what is needed and how it has to be protected","TPM, support period and encryption belong in the list before the price does."],
 ["Buy from an approved vendor and check that it's genuine","Counterfeit hardware is a supply chain attack."],
 ["Tag it, record it and assign an owner","No owner, no patches."],
 ["Track it and keep it patched","The inventory shows which ones are missing."],
 ["Take it out of use and revoke its accounts and certificates","A forgotten certificate still opens the VPN."],
 ["Erase or destroy the drive and keep the certificate","The proof goes into the inventory, and the entry is closed."]]},

{id:"sanitize",obj:"4.2",title:"End of the Drive",n:6,desc:"Choose the BEST way out for 6 cases.",inst:"Pick what fits each case BEST.",pairs:[
 ["Self-encrypting SSDs go to another department","Cryptographic erase","The key is destroyed in a second. Overwriting doesn't reach every cell of an SSD."],
 ["Magnetic hard disks stay in the company and will be used again","Overwrite","One full pass is enough for modern disks."],
 ["Old magnetic tapes that nobody will use again","Degauss","The magnet makes them useless as well as empty."],
 ["Drives of any kind with top-secret data","Shred","Physical destruction, the only choice that needs no trust."],
 ["An outside company destroys 500 drives. The auditor wants proof","Certificate of destruction","With serial numbers, date and signature."],
 ["Tax records are full of personal data, but the law wants them for years","Retention policy","Keep them as long as needed, and not a day longer."]]},

{id:"vulnorder",obj:"4.3",kind:"order",title:"The Vulnerability Cycle",desc:"Put the 5 phases of vulnerability management in order.",inst:"Put these tasks in order. The rows name the phases.",
 note:"It's a circle. After the report, the next scan begins.",steps:[
 ["Scan all systems, with an account that can sign in","A credentialed scan finds much more.","Identify"],
 ["Sort the findings by severity, exposure and value of the system","9,000 findings at once can't be fixed.","Prioritize"],
 ["Patch, change the setting or isolate the system","If there's no patch, use a compensating control.","Remediate"],
 ["Scan again","\"Installed\" isn't the same as \"fixed\".","Verify"],
 ["Tell the owners and management what is closed and what is still open","Open risks need a name and a date.","Report"]]},

{id:"vulnprio",obj:"4.3",title:"Which Hole First?",desc:"Put 5 findings in the order you would fix them.",inst:"The scan found five holes. Put them in the order in which you should fix them.",
 note:"The score alone doesn't decide. Is it being exploited? Can an attacker reach it? How much would it hurt?",steps:[
 ["CVSS 9.8, already exploited in the wild, public web server","Severe, used right now and reachable by everyone."],
 ["CVSS 9.8, exploit code is public, internal file server","An attacker needs a foot in the door first, but then it's easy."],
 ["CVSS 9.8, no exploit known, internal file server","Same score and same place, but nobody has a tool for it yet."],
 ["CVSS 5.3, no exploit known, internal file server","Only medium. It goes with the monthly patches."],
 ["CVSS 5.3, no exploit known, test PC without any network","Medium, and nobody can reach it."]]},

{id:"vulnterm",obj:"4.3",title:"Scan Results and Fixes",n:6,desc:"Match 6 situations to a term.",inst:"Pick the term each situation describes.",pairs:[
 ["The scanner reports a hole that isn't there","False positive","Costs time. Check before you call someone at night."],
 ["The scanner misses a hole that is there","False negative","The dangerous kind, because nobody knows about it."],
 ["The scanner signs in and reads the installed versions","Credentialed scan","More findings, fewer false alarms."],
 ["The scanner sees only what a stranger would see","Non-credentialed scan","Open ports and banners."],
 ["The patch would break the old program, so management signs for the risk until June","Exception","With an owner and an end date."],
 ["A rule in the WAF covers the hole until the patch arrives","Virtual patch","A compensating control. The hole itself is still there."],
 ["Outsiders are paid for the holes they report","Bug bounty","The rules say what may be tested."],
 ["A tool reads the source code for mistakes","Static analysis","It finds holes before the program ever runs."],
 ["A tool finds cloud storage that is open to everyone","CSPM","Cloud security posture management."]]},

{id:"monitor",obj:"4.4",title:"See What Happens",n:6,desc:"Match 6 needs to a monitoring tool or task.",inst:"Pick what fits each need.",pairs:[
 ["Collect the logs of all systems and connect them","SIEM","One line means little. The connection tells the story."],
 ["Who talked to whom, and how many bytes were sent?","NetFlow","Only the metadata, so it can be kept for months."],
 ["The IDS needs a copy of the traffic of a switch port","Port mirroring","Also called SPAN."],
 ["Read the load and temperature of switches, encrypted","SNMPv3","Versions 1 and 2c send everything in the clear."],
 ["Check 800 PCs against a secure baseline without doing it by hand","SCAP","A common language for checklists and vulnerabilities."],
 ["The events of all systems must line up on one timeline","NTP","Without the same clock, no correlation works."],
 ["A rule fires 300 times a day, and nobody looks at it any more","Alert tuning","Change the threshold or add context. Don't just turn it off."],
 ["The law asks for last year's logs","Archiving","Cheap storage, but protected against changes."],
 ["A published list of secure settings for Windows Server","CIS Benchmark","A good starting point for your own baseline."]]},

{id:"factors",obj:"4.5",title:"Authentication Factors",n:7,desc:"Sort 7 ways to sign in by their factor.",inst:"Is it something you know, something you have or something you are?",
 note:"Multifactor means two different kinds. A password and a security question are the same kind twice.",pairs:[
 ["A password",KNOW,"It can be guessed, stolen or told."],
 ["A PIN",KNOW,"The smart card it belongs to is the other factor."],
 ["The answer to a security question",KNOW,"Often the weakest link, because others know it too."],
 ["A hard token that shows a new code every 30 seconds",HAVE,"You have to hold it in your hand."],
 ["A smart card",HAVE,"The key is in the chip."],
 ["The authenticator app on a phone",HAVE,"It proves that you have this phone."],
 ["A USB security key",HAVE,"It resists phishing, because it checks the website's address."],
 ["A fingerprint",ARE,"You can't change it after a leak."],
 ["A scan of the iris",ARE,"Very exact, and the hardware is expensive."],
 ["The shape of the face",ARE,"Good readers check that it's a living person."]]},

{id:"access",obj:"4.5",title:"Access Control Models",n:6,desc:"Match 6 situations to an access model.",inst:"Pick the model each situation shows.",pairs:[
 ["Nurses can open patient charts because they're nurses","Role-based","The job decides. A new nurse gets the role, not 40 single rights."],
 ["The same line holds for everyone: only from the office network","Rule-based","Like a firewall. Who you are doesn't matter."],
 ["The owner of a file decides who may open it","Discretionary","Flexible, but people share too much."],
 ["The clearance must match the label on the document","Mandatory","The system decides. Not even the owner can change it."],
 ["Contractors can sign in from 8 a.m. to 6 p.m.","Time-based","Outside these hours, a stolen password is useless."],
 ["Admin rights for two hours, after an approved request","Just-in-time","No standing rights that somebody could steal."],
 ["Department, device and data label together decide","Attribute-based","The finest model, and the most work."]]},

{id:"identity",obj:"4.5",title:"Identity Vocabulary",n:6,desc:"Match 6 descriptions to an identity term.",inst:"Pick the term each description fits.",pairs:[
 ["An XML message tells the travel website that the employee is signed in","SAML","Common for web sign-ins in companies."],
 ["An app may read your calendar, but never sees your password","OAuth","It's about permission, not about who you are."],
 ["\"Sign in with\" another account, built on top of OAuth","OpenID Connect","It adds the answer to \"who is this?\"."],
 ["A program looks up a user in the directory","LDAP","TCP 389, or 636 with TLS."],
 ["Two companies accept each other's accounts","Federation","The accounts stay where they are, and the trust connects them."],
 ["Admin passwords lie in a vault and change after every use","PAM","Privileged access management."],
 ["A sealed account for the day when nothing else works","Break-glass account","Every use of it must raise an alarm."],
 ["Check an ID card before the first account is created","Identity proofing","Is this really the person?"],
 ["On the last day, all accounts are turned off","Deprovisioning","Do it before the person leaves the building."],
 ["Someone has changed jobs three times and still has all the old rights","Privilege creep","Regular access reviews find it."]]},

{id:"automate",obj:"4.6",title:"Automation, for Better or Worse",n:6,desc:"Match 6 stories about scripts and playbooks to a term.",inst:"Pick the term each story is about.",pairs:[
 ["HR adds a new employee, and the accounts appear by themselves","User provisioning","No waiting, and nobody forgets a right or gives too many."],
 ["Someone changed a setting by hand, and the tool puts it back","Desired state","Configuration drift is corrected all the time."],
 ["The alert looks up the address, isolates the PC and opens a ticket","SOAR playbook","Seconds in place of an hour."],
 ["The build stops because a library has a known hole","Security test in CI/CD","Found before the customers get it."],
 ["The script may never block a domain controller","Guardrail","A limit that holds even when the logic is wrong."],
 ["If this one automation server dies, nobody gets an account any more","Single point of failure","Write down how to do it by hand."],
 ["A faulty loop disables 2,000 accounts in a minute","Runaway automation","Limit the number, and let a person approve the rest."],
 ["A model learns what is normal and reports the rest","Anomaly detection","It finds the unknown, but it needs tuning."]]},

{id:"irphase",obj:"4.7",title:"Incident Response Phases",n:6,desc:"Match 6 actions to their phase.",inst:"Pick the phase each action belongs to.",pairs:[
 ["Play through a ransomware attack at the table","Preparation","Everything that happens before the incident."],
 ["Check whether the alert is real","Identification","Is it an incident at all?"],
 ["Copy the disk and write down who had it","Investigation","The evidence has to hold up in court."],
 ["Cut the infected laptop off from the network","Containment","Stop the spread, but leave the PC on."],
 ["Remove the back door and restore from a clean backup","Eradication/recovery","Close the way in, too, or they'll be back."],
 ["Report the breach to the authority within the deadline","Notification","The law sets the time, often 72 hours or less."],
 ["Find the root cause and improve the playbook","Post-incident","Lessons learned, without blame."]]},

{id:"irorder",obj:"4.7",title:"Ransomware on a Laptop",desc:"Put the 7 steps of the response in order.",inst:"The EDR reports ransomware on one laptop. Put the response in order.",
 note:"First stop the bleeding, then secure the evidence, then clean up. If you wipe first, you'll never know how they got in.",steps:[
 ["Check whether the alert is real","Two minutes that prevent a false alarm for the whole company."],
 ["Cut the laptop off from the network, but leave it on","It can't spread any more, and the memory is still there."],
 ["Copy the memory and then the disk","The most volatile evidence comes first."],
 ["Find out how it got in and who else has it","Search for the same signs on all other PCs."],
 ["Install the laptop again and restore clean files","Don't try to clean it. Trust only a new installation."],
 ["Put it back into use and watch it closely","Attackers like to come back."],
 ["Write down what worked and what didn't","The next team will read this report first."]]},

{id:"datasrc",obj:"4.8",title:"Pick the Data Source",n:6,desc:"Find the source that answers 6 questions.",inst:"Pick the source that answers each question BEST.",pairs:[
 ["Who entered the server room at 2 a.m.?","Badge log and camera","The badge says whose card, the camera says who."],
 ["How much data left the network, and where did it go?","NetFlow records","Addresses, times and bytes, but no contents."],
 ["What exactly was in the transfer?","Packet capture","Everything, if it wasn't encrypted."],
 ["Which malware was running without any file?","Memory dump","Only possible while the PC is on."],
 ["Which accounts had failed sign-ins?","Authentication log","Event 4625 on Windows, auth.log on Linux."],
 ["Did this server have the hole last month?","Old scan reports","A new scan shows only today."],
 ["Who changed the firewall rule?","Audit log","Who, what and when, for every change."],
 ["Which file did the user delete before leaving?","Forensic disk image","A bit-by-bit copy also holds deleted space."]]},

{id:"events",obj:"4.8",title:"Windows Event IDs",n:6,desc:"Match 6 events to their number.",inst:"Pick the event ID you would search for.",
 note:"4625 many times, then 4624, then 4732: somebody guessed a password and gave themselves rights.",pairs:[
 ["Somebody signed in","4624","The logon type tells how: 2 at the keyboard, 3 over the network, 10 with Remote Desktop."],
 ["A sign-in failed","4625","Many in a row mean guessing."],
 ["A new user account was created","4720","Who did it, and was there a ticket?"],
 ["An account joined a local group","4732","Look at the group. Administrators is the one to worry about."],
 ["An account was locked","4740","The event names the PC where the attempts came from."],
 ["The Security log was cleared","1102","Almost never for a good reason."],
 ["A new service was installed","7045","In the System log. Malware likes to stay as a service."]]},

/* ---------- 5.0 Security program management and oversight ---------- */
{id:"docs",obj:"5.1",title:"Policy, Standard, Procedure, Guideline",n:7,desc:"Sort 7 sentences by the document they belong in.",inst:"Sort each sentence by the kind of document it belongs in.",
 note:"Policy: what we want, and why. Standard: exact values that must be met. Procedure: step by step. Guideline: good advice.",pairs:[
 ["All company data must be classified and protected","Policy","A goal for everyone, without details."],
 ["Company devices are for company work","Policy","The heart of an acceptable use policy."],
 ["Laptops use AES-256 for the whole disk","Standard","An exact value that can be checked."],
 ["Passwords have at least 14 characters","Standard","A number, not a wish."],
 ["Step 4: write the recovery key into the vault","Procedure","Somebody follows it line by line."],
 ["If the SIEM is down: first call the on-call engineer, then restart the collector","Procedure","A runbook for a certain case."],
 ["A passphrase of four words is easy to remember","Guideline","A tip. Nobody checks it."],
 ["The maker recommends these settings for small offices","Guideline","Recommended, not required."]]},

{id:"risk",obj:"5.2",title:"Risk Treatment",n:6,desc:"Sort 6 decisions by how they treat a risk.",inst:"Sort each decision by its risk treatment.",
 note:"Transfer: someone else pays. Avoid: we stop doing it. Mitigate: we make it smaller. Accept: we live with it, in writing.",pairs:[
 ["Buy insurance against ransomware","Transfer","The money is insured. The good name isn't."],
 ["A payment provider handles all card numbers","Transfer","By contract, but you still answer to your customers."],
 ["Add MFA and EDR","Mitigate","A breach becomes less likely."],
 ["Patch the web server","Mitigate","The hole is closed, other risks remain."],
 ["Switch off the old file-sharing service for good","Avoid","What doesn't exist can't be attacked."],
 ["Don't open an office in a flood area","Avoid","The activity itself is dropped."],
 ["The repair costs more than the damage, so management signs","Accept","A decision with a name under it, not a forgotten ticket."]]},

{id:"riskcalc",obj:"5.2",title:"Calculate the Risk",desc:"Work out SLE, ALE and the value of a control. New numbers every time.",inst:"Use the numbers in the exhibit.",
 note:"SLE = asset value × exposure factor. ALE = SLE × ARO. A control is worth it if it saves more per year than it costs.",pairs:[
 ["Single loss expectancy","Asset value × exposure factor","What one event costs."],
 ["Annualized loss expectancy","SLE × ARO","What it costs per year, on average."],
 ["Once in 10 years","ARO 0.1","Events per year: 1 divided by 10."],
 ["Twice a year","ARO 2","It can be more than 1."],
 ["Yearly value of a control","ALE before minus ALE after minus its cost","If this is negative, don't buy it."]],
 build(){const $=n=>"$"+Math.round(n).toLocaleString("en-US");
   for(;;){const av=pick([80,120,200,240,400,500,800])*1000,ef=pick([10,20,25,30,40,50,75]),every=pick([2,4,5,10]),aft=every*pick([2,4,5]),sle=av*ef/100,ale=sle/every,al2=sle/aft,cost=Math.round((ale-al2)*pick([.25,.4,.5,.6])/500)*500,net=ale-al2-cost;
    const r=[["Single loss expectancy (SLE)",sle,`${$(av)} × ${ef}% = ${$(sle)}. That's the damage of one flood.`],["Annualized loss expectancy (ALE) today",ale,`Once in ${every} years is an ARO of ${+(1/every).toFixed(2)}. ${$(sle)} × ${+(1/every).toFixed(2)} = ${$(ale)}.`],
     ["ALE with the control",al2,`Once in ${aft} years is an ARO of ${+(1/aft).toFixed(3)}. ${$(sle)} × ${+(1/aft).toFixed(3)} = ${$(al2)}.`],["What the control saves per year, before its own cost",ale-al2,`${$(ale)} − ${$(al2)} = ${$(ale-al2)}.`],["What is left after paying for the control",net,`${$(ale-al2)} − ${$(cost)} = ${$(net)}. It's positive, so the control is worth it.`]];
    const v=r.map(x=>x[1]),more=[av/every,sle*every,ale-cost].filter(x=>x>0&&!v.includes(x));
    if(cost<=0||net<=0||new Set(v).size<5||v.some(x=>x%1)||av/every%1)continue;
    const all=[...new Set([...v,...more])].sort((a,b)=>b-a);
    return {inst:"The company wants to protect a server room against floods. Use the numbers in the exhibit.",kind:"match",xname:"Risk register",exhibit:[`Asset value          ${$(av)}`,`Exposure factor      ${ef}%`,`Flood today          once in ${every} years`,`Flood with a pump    once in ${aft} years`,`Cost of the pump     ${$(cost)} per year`].join("\n"),
     rows:r.map(([l,n,w])=>({l,a:$(n),w})),choices:all.map($)}}}},

{id:"riskterms",obj:"5.2",title:"Risk Vocabulary",n:6,desc:"Match 6 descriptions to a risk term.",inst:"Pick the term each description fits.",pairs:[
 ["How much risk is management ready to take?","Risk appetite","It decides which risks may stay."],
 ["What is left after all controls","Residual risk","It's never zero. Somebody has to accept it."],
 ["The risk before any control","Inherent risk","The starting point."],
 ["The list of all risks with owner, score and status","Risk register","Review it regularly, or it's only a list."],
 ["Which business functions hurt most when they stop?","Business impact analysis","RTO and RPO come out of it."],
 ["High, medium and low, in a colored grid","Qualitative analysis","Quick, but it rests on opinions."],
 ["Losses in dollars per year","Quantitative analysis","It needs good numbers."],
 ["How many times a year does it happen?","ARO","Annualized rate of occurrence."],
 ["The part of the value that one event destroys","Exposure factor","In percent. 100% is a total loss."]]},

{id:"agree",obj:"5.3",title:"Agreement Types",n:6,desc:"Match 6 purposes to a contract.",inst:"Pick the document for each purpose.",pairs:[
 ["99.9% uptime, or money back","SLA","Service-level agreement: numbers with consequences."],
 ["The terms for all future work with this vendor","MSA","Master service agreement. Each project adds a short SOW."],
 ["The tasks, dates and price of one project","SOW","Statement of work."],
 ["Shared secrets must stay secret","NDA","Sign it before the first meeting."],
 ["Two agencies write down that they want to work together","MOU","Memorandum of understanding: an intent, usually not binding."],
 ["The internal target \"tickets answered within an hour\"","SLO","Service-level objective, the number inside an SLA."],
 ["Two partners list in detail who does what","MOA","Memorandum of agreement, more binding than an MOU."],
 ["What the testers may do, and at what time","Rules of engagement","Signed before the first packet is sent."]]},

{id:"vendor",obj:"5.3",title:"Choose and Watch a Vendor",desc:"Put the 6 stages of a vendor relationship in order.",inst:"The company looks for a cloud backup provider. Put the stages in order.",
 note:"The end belongs to the plan from the start: how do we get our data back?",steps:[
 ["Ask the market what is possible (RFI)","Request for information. Nobody has to make an offer yet."],
 ["Ask a few vendors for a proposal (RFP)","Request for proposal, with your requirements in it."],
 ["Check their security, finances and conflicts of interest","Due diligence. Ask for audit reports, not for promises."],
 ["Sign the contract with a right-to-audit clause","What isn't in the contract can't be demanded later."],
 ["Monitor the service and assess the vendor every year","Certificates expire, and companies get sold."],
 ["End it: get the data back and remove all access","Ask for proof that they've deleted your data."]]},

{id:"compliance",obj:"5.4",title:"Compliance and Privacy",n:6,desc:"Match 6 situations to a term.",inst:"Pick the term each situation is about.",pairs:[
 ["A lawsuit is expected, so these emails must not be deleted","Legal hold","It beats every deletion rule."],
 ["A customer wants all their data removed","Right to be forgotten","Unless a law says that you must keep it."],
 ["Every employee confirms that they've read the policy","Acknowledgement","So that nobody can say they didn't know."],
 ["The head of IT signs that the controls are in place","Attestation","A formal statement, with a name under it."],
 ["The newsletter comes only after the customer has ticked the box","Opt-in","Silence isn't consent."],
 ["The data has to stay in the country","Data sovereignty","It decides which cloud regions you may use."],
 ["The authority demands a share of the yearly sales","Fine","The best-known result of poor compliance."],
 ["Customers leave after the breach was in the news","Reputational damage","It can cost more than the fine."],
 ["A court orders the company to hand over records","Subpoena","Call the legal team first."]]},

{id:"dataroles",obj:"5.4",title:"Who Is Who with Data",n:6,desc:"Match 6 tasks to a data role.",inst:"Pick the role each description fits.",pairs:[
 ["Answers for the data and decides how it's classified","Data owner","Usually a manager, not IT."],
 ["Makes the backups and sets the permissions","Data custodian","Usually IT. Carries out what the owner decided."],
 ["Keeps the data correct, complete and well described","Data steward","Takes care of the quality."],
 ["The shop that decides why it collects addresses","Data controller","Has the duty towards the customer."],
 ["The mailing company that sends letters for the shop","Data processor","May do only what the contract says."],
 ["The storage company that the mailing company hired","Subprocessor","The controller has to know about it."],
 ["The person the data is about","Data subject","Has rights: to see it, correct it and have it deleted."]]},

{id:"pentest",obj:"5.5",title:"Penetration Testing Terms",n:6,desc:"Match 6 descriptions to a test term.",inst:"Pick the term each description fits.",pairs:[
 ["The testers get plans, accounts and source code","Known environment","Also called white box. Deep and quick."],
 ["The testers get a normal account and a rough plan","Partially known environment","Also called gray box."],
 ["The testers know only the name of the company","Unknown environment","Also called black box. Close to a real attack."],
 ["Attacks the way a real enemy would","Red team","The red team plays the attacker, with the attacker's methods."],
 ["Finds and stops the attack","Blue team","The blue team defends: it watches, finds and responds."],
 ["Attackers and defenders share every finding at once","Purple team","Both learn faster."],
 ["Read job offers and DNS records of the target","Passive reconnaissance","The target can't notice it."],
 ["Scan the ports of the target","Active reconnaissance","It touches the target, so you need permission."]]},

{id:"audits",obj:"5.5",title:"Audits and Assessments",n:6,desc:"Match 6 descriptions to an audit term.",inst:"Pick the term each description fits.",pairs:[
 ["Compares what is with what should be","Gap analysis","The result is a to-do list."],
 ["An independent company checks the controls","Third-party audit","It counts more than your own word."],
 ["The team checks itself before the real audit","Self-assessment","Cheap, but not independent."],
 ["The authority checks whether the law is kept","Regulatory audit","You can't refuse this one."],
 ["100 of 5,000 accounts are looked at","Sampling","Good enough if they're picked at random."],
 ["How do we compare with others in our industry?","Benchmarking","You learn where you stand, not whether it's safe."],
 ["It gives the auditors their power and their limits","Audit charter","Signed by the board."],
 ["The international standard for managing information security","ISO/IEC 27001","A company can be certified for it."]]},

{id:"training",obj:"5.6",title:"Build an Awareness Program",n:6,desc:"Match 6 situations to a kind of training or a number.",inst:"Pick what each situation describes.",pairs:[
 ["A course in the first week at the company","Onboarding training","Before the first phishing mail arrives."],
 ["Ten minutes every quarter for everyone","Ongoing training","People forget, and attacks change."],
 ["The finance team practices with false payment orders","Targeted training","For those with the highest risk."],
 ["A short lesson right after a click on the test mail","Corrective training","At once and friendly, not as a punishment."],
 ["How many people fell for the test mail?","Click rate","It should go down."],
 ["How many people warned the security team?","Report rate","It should go up. One early warning protects all the others."],
 ["Who has finished the course?","Completion rate","It shows who took part, not who learned something."]]},

{id:"habits",obj:"5.6",title:"Safe or Risky?",n:8,desc:"Judge 8 things people do at work.",inst:"A colleague asks you about these things. Safe or risky?",
 note:"Good training doesn't make people afraid. It shows them what to do instead.",pairs:[
 ["You clicked on a strange link, and you report it at once","Safe","The best thing you can do now. Nobody should be blamed for it."],
 ["You check a new bank account by calling the number in the same email","Risky","The attacker wrote that number too. Use the one you already have."],
 ["You charge your phone with a cable you found in a meeting room","Risky","A cable can hold a computer."],
 ["You use the company VPN in a hotel","Safe","The hotel sees only encrypted traffic."],
 ["You approve a sign-in request you didn't start, so that it stops","Risky","Somebody has your password. Tap No, change it and report it."],
 ["You keep all passwords in the company's password manager","Safe","A long and different one for every site."],
 ["You hold the badge door open for someone with full hands","Risky","Kindness is the oldest trick. Ask them to use their badge."],
 ["You ask a stranger without a badge whom they're visiting","Safe","Polite and effective."],
 ["You post a photo of your new badge","Risky","It can be copied from the picture."],
 ["You paste a contract into a public chatbot to get a summary","Risky","Use the approved tool, or no tool."],
 ["You lock the screen for a two-minute break","Safe","Windows key + L. Two minutes are enough for an attacker."]]}
];
})();
