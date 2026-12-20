# On Call

Open **Troubleshooting Cases** in any of the four study games. Follow one ticket through four decisions. Each step supplies the evidence you need, and you can try another option after a mistake. Three stars mean you made every decision correctly on your first try.

After closing a ticket, select **Try the follow-up**. This starts a separate practice question with a different scenario. It can earn practice XP or go into Review Mistakes without changing your case stars.

These unofficial exercises, outputs and organizations are fictional. The references below explain the technical concepts used in the original exercises. The numbers in the first column refer to the public exam objectives linked in each heading.

## [CompTIA Network+ N10-009](https://assets.ctfassets.net/82ripq7fjls2/113XqW3JHT7AlIU33M63I0/af42da2af7383a38f318bad10aa9afbd/Network_Plus_N10-009_Exam_Objectives.pdf)

| Objective | Case | Technical reference |
|---|---|---|
| 1.7 | One Register Can't Reach the Stockroom | [RFC 1878 subnet table](https://www.rfc-editor.org/rfc/pdfrfc/rfc1878.txt.pdf) |
| 2.2 | The Uplink That Passes Half the Traffic | [Cisco VLAN configuration](https://www.cisco.com/c/en/us/td/docs/switches/campus-lan-switches-access/Catalyst-1200-and-1300-Switches/cli/C1200-cli/vlan-commands.html) |
| 2.3 | The Gallery's Busy Airwaves | [Cisco RF channels](https://www.cisco.com/c/en/us/support/docs/smb/wireless/CB-Wireless-Mesh/2069-tz-Changing-RF-Channels.html) |
| 3.2 | The Noon Slowdown | [RFC 7011 flow information](https://www.rfc-editor.org/rfc/rfc7011.html) |
| 1.2 | One Checkout Server Is Doing All the Work | [AWS target health checks](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html) |
| 1.4 | The Directory That Only Fails for Large Answers | [RFC 9210 DNS transport](https://www.rfc-editor.org/rfc/rfc9210.html) |

## [CompTIA A+ Core 1 220-1201](https://assets.ctfassets.net/82ripq7fjls2/1oSdlyujpaX3GrM0rir6Ge/91afb2be72785281e8fb4c0d9a70c6f4/CompTIA-A-220-1201-Exam-Objectives-3.0.pdf)

| Objective | Case | Technical reference |
|---|---|---|
| 2.8 | The Jack Behind the Bookcase | [Fluke Networks wire mapping](https://www.flukenetworks.com/datacom-cabling/copper-testing/MicroMapper) |
| 1.2 | The Traveling Presenter's Dock | [VESA DisplayPort FAQ](https://www.displayport.org/faq/) |
| 3.7 | A Pay Slip in the Output Tray | [HP personal print jobs](https://support.hp.com/us-en/document/ish_7347826-7347877-16) |
| 3.4 | The Invisible Upgrade | [Kingston M.2 interfaces](https://www.kingston.com/en/support/technical/products/skc2000) |
| 3.1 | Fuzzy Text at the Welcome Desk | [Microsoft display resolution](https://support.microsoft.com/en-gb/windows/hardware/display-graphics/change-your-screen-resolution-and-layout-in-windows) |
| 1.3 | Deliveries That Appear Back at the Depot | [Apple cellular settings](https://support.apple.com/guide/iphone/view-or-change-cellular-data-settings-iph3dd5f213/ios) |

## [CompTIA A+ Core 2 220-1202](https://assets.ctfassets.net/82ripq7fjls2/6I8WL66IBa1AUovioDGrnM/f74a7eca336fd4e4c8e723a1f893086d/CompTIA-A-220-1202-Exam-Objectives-3.0.pdf)

| Objective | Case | Technical reference |
|---|---|---|
| 1.8 | Yesterday's Mix Is Gone | [Apple Time Machine](https://support.apple.com/en-au/guide/mac-help/mh11422/mac) |
| 1.9 | The Roster That Opens for One Person | [GNU Coreutils permissions](https://www.gnu.org/software/coreutils/manual/coreutils.pdf) |
| 1.11 | A Slide Deck That Vanished on the Train | [Microsoft OneDrive Files On-Demand](https://support.microsoft.com/en-us/onedrive/save-disk-space-with-onedrive-files-on-demand-for-windows?ad=us&rs=en-us&ui=en-us) |
| 1.4 | Three Minutes Before the First Customer | [Microsoft startup apps](https://support.microsoft.com/en-us/windows/experience/startup-boot/configure-startup-applications-in-windows) |
| 2.2 | Reads at the Desk, Writes on the Server | [Microsoft share and NTFS permissions](https://learn.microsoft.com/en-us/iis/web-hosting/configuring-servers-in-the-windows-web-platform/configuring-share-and-ntfs-permissions) |
| 4.10 | A Fix That Exists Only in the Chat | [NIST Generative AI Profile](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf) |

## [CompTIA Security+ SY0-801](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf)

| Objective | Case | Technical reference |
|---|---|---|
| 4.5 | Two Jobs, One Account | [Microsoft identity governance](https://learn.microsoft.com/en-us/azure/active-directory/governance/identity-governance-overview) |
| 3.3 | The Report With One Person in It | [ICO anonymisation guidance](https://ico.org.uk/media2/aahlfdke/anonymisation-all-1-0-21.pdf) |
| 3.4 | Green Backups, Missed Target | [AWS recovery objectives](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/disaster-recovery-dr-objectives.html) |
| 4.4 | The Quietest Morning on Record | [Microsoft connector health](https://learn.microsoft.com/en-us/azure/sentinel/monitor-data-connector-health) |
| 5.3 | The Vendor With the Wrong Report | [NIST Cybersecurity Framework 2.0](https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf) |
| 4.6 | Two Tickets for Every Alert | [AWS idempotent requests](https://docs.aws.amazon.com/wellarchitected/2024-06-27/framework/rel_prevent_interaction_failure_idempotent.html) |

## Adding future questions

Saved mistakes refer to positions in the question bank. Put new questions after the current entries in script load order, for example in a new file with the next number. For an On Call ticket, assign `followUp: EXAM.qs.length` immediately before appending its related question. Use the same primary objective, a fresh exhibit, and an explanation for every choice. Run `npm test` to rebuild the games and check the complete case and follow-up sequence.
