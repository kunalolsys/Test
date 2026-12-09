# 👟 HMQ SHOES VENTURE — Sole Manufacturing ERP
### Complete User Guide & Step-by-Step Operations Flow (Simple Hinglish)

> **Yeh software kis liye hai?**  
> Yeh software sirf **HMQ Shoes Venture** ke **Shoe Sole Manufacturing** plant ke liye banaya gaya hai — jismein Raw Material purchase se lekar Store Stock, Customer Order Approval, Machine Production, Shift Closing, Packing aur Final Dispatch tak ka poora hisaab ek hi jagah track hota hai.

---

## 🧭 1. End-to-End Factory Flow (Pura Kaam Kaise Chalta Hai)

```text
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                          🏭 HMQ SHOES VENTURE — MASTER FLOW                         │
└─────────────────────────────────────────────────────────────────────────────────────┘

  [1️⃣ SETUP / MASTERS] (Admin/Owner)
   Raw Material + Suppliers + Machines + Sole Products (BOM) + Colours + Die/Mould
         │
         ▼
  [2️⃣ PURCHASE & RECEIVING] (Purchase User ➔ Store Manager)
   Purchase Order (PO) ──▶ Material Factory Aaya (GRN / Stock In)
                                 │
                        ┌────────┴────────┐
                        ▼                 ▼
               ✅ Accepted Qty    ❌ Damaged / Rejected
              (Approve & Post)    (Alag Track — Stock Mein Add Nahi Hoga)
                        │
                        ▼
               📦 Raw Material Stock Badh Gaya + Ledger Updated
                        │
         ┌──────────────┴──────────────┐
         ▼                             ▼
  [3️⃣ CUSTOMER ORDER]           [🔔 LIVE ALERTS]
   Order Entry (Sales/Admin)     Low Stock / Critical Stock Alert
         │                       (Auto Notification Bell 🔔)
         ▼
   👔 GM / Approver Check ──(Reject / Return)──▶ Correction ke liye wapas
         │
    (✅ Approved)
         │
         ▼
  [4️⃣ PRODUCTION PLANNING & FLOOR] (Production Head ➔ Floor Manager)
   Machine + Shift + Die/Mould Assign ──▶ ⚠️ Capacity Overload Check
         │
         ▼
   📋 Job Card Generate ──▶ 📤 Store se Material Issue (Stock Out)
         │
         ▼
   ⚙️ Production Entry (Good Output + Reject + Wastage)
         │
         ▼
   🌙 Shift Closing Submit (Actual vs Balance Output)
         │
         ▼
  [5️⃣ PACKING & FINISHED GOODS] (Packing In-charge)
   Good Sole Output ──▶ Packing Entry ──▶ Approve & Post ──▶ 🏷️ Finished Goods Stock (+)
         │
         ▼
  [6️⃣ DISPATCH] (Dispatch User)
   Pending Order List ──▶ Partial / Full Dispatch Entry ──▶ Post ──▶ 🚚 Customer ko Dispatch!
```

---

## 👥 2. Kis Role Ka Kya Kaam Hai? (Role-Wise Responsibility)

Har employee apni **Email / User ID aur Password** se login karega. Jis user ko jis module ki permission hogi, use sidebar mein wahi screens dikhengi:

| Icon | Role Name | Aapko Kya Karna Hai? |
| :--- | :--- | :--- |
| 👑 | **Admin / Owner** | Users banana, Role & User-wise permissions set karna, Masters (Machine, Die, Sole, Material) aur Factory Settings manage karna. |
| 👔 | **GM / Approver** | Customer Orders ko check karke **Approve / Reject / Return** karna, aur Stock Adjustments approve karna. |
| 🛒 | **Purchase User** | Suppliers add karna, Purchase Orders (PO) banana, aur factory mein aaye maal ki **Stock In (GRN)** entry dalna. |
| 📦 | **Store Manager** | Stock In ko verify karke **Approve & Post** karna, Job Card ke liye **Stock Out (Material Issue)** karna, aur Stock Ledger / Physical Adjustment dekhna. |
| 📅 | **Production Head** | GM se approved orders ko **Machine, Date, Shift aur Die/Mould** assign karke Production Plan banana. |
| 👷 | **Floor Manager** | Plan ke against **Job Card** banana, daily **Good/Reject/Wastage** dalna, aur har shift ke end mein **Shift Closing** submit karna. |
| 🎁 | **Packing In-charge** | Taiyar soles ki **Packing Entry** dalna aur approve karke Finished Goods stock badhana. |
| 🚚 | **Dispatch User** | Pending orders ke against **Dispatch Entry** (Vehicle/LR details) dalna aur post karna. |
| 📊 | **Accounts / Reports** | Stock valuation, Ledger summary, aur saare MIS Excel reports download/print karna. |
| 🔧 | **Operator** | Apne assigned Job Card ko dekhna aur machine production reading enter karna. |

---

## 📋 3. Step-by-Step Software Kaise Use Karein?

### Step 1: Login & Dashboard Samajhna 🔐
1. Browser mein software open karein aur apni **User ID (Email) + Password** se login karein.
2. **Dashboard** par aapko turant dikhega:
   * 💰 **Raw Material Stock Value** aur **Low / Critical Stock Alerts**
   * ⏳ **Pending GM Order Approvals**
   * ⚙️ **Machine-wise Planned vs Actual Production**
   * 🎁 **Packing Pending** aur 🚚 **Dispatch Pending** count
3. **Top Right Corner (🔔 Bell Icon):** Jab bhi koi stock kam hoga, order approval ke liye aayega, ya shift closing late hogi, toh Bell icon par **Red Badge** aur screen par **Live Popup Alert** aayega.

---

### Step 2: Masters Setup Karna (Sirf Ek Baar / Naya Item Aane Par) 🛠️
Koi bhi entry karne se pehle masters ready hone chahiye:
* **Raw Materials (`Inventory ➔ Raw Materials`):** Material ka naam, category (`EVA compound`, `rubber compound`, `chemical`, `pigment/colour`, `packing material`), unit (`KG`, `bag`, `drum`), **Min Stock (Critical)**, **Reorder Level (Low)**, aur Rack location dalein. *(Aap Excel/CSV se bulk import bhi kar sakte hain).*
* **Suppliers (`Inventory ➔ Suppliers`):** Vendor ka naam, phone, GST aur address save karein.
* **Plant Masters (`Production ➔ Plant Masters`):**
  * **Machines:** Machine name aur per-shift capacity dalein.
  * **Sole Products:** Sole ka naam aur **BOM (Bill of Materials)** — yani 1 pair sole banane mein kaunsa raw material kitna lagta hai.
  * **Colours & Die/Mould:** Colours aur kaunsi Die kis Machine aur Sole par chalegi, woh link karein.

---

### Step 3: Purchase Order (PO) aur Stock In (GRN) 🛒➡️📦
Factory mein raw material mangwane aur stock mein chadhane ka flow:

```text
[Purchase Order Banao] ──▶ [Maal Factory Aaya: Stock In (Draft/Submit)]
                                          │
                           ┌──────────────┴──────────────┐
                           ▼                             ▼
                  [Store Manager Verify]        [Damaged / Rejected Qty]
                   (Approve & Post ✅)           (Alag record hoga)
                           │
                           ▼
             [Stock Badha + Ledger Updated 📈]
```

1. **Purchase Order:** `Purchase Orders` mein jakar Supplier, Material, Quantity, Rate aur Delivery Date dalein aur Submit karein.
2. **Stock In (GRN):** Jab gaadi factory gate par aaye:
   * `Stock In` par click karein, PO select karein (ya direct supplier chunein), Invoice No. dalein.
   * **Invoice Qty** aur **Physically Received Qty** check karein.
   * Jitna maal sahi hai use **Accepted Qty** mein dalein; agar koi maal toota/kharab ya kam/zyada hai toh **Damaged / Rejected / Short / Excess** box mein dalein.
3. **Important Rule ⚠️:** Jab tak authorized person entry ko **Approve** karke **Post** nahi karega, tab tak stock nahi badhega. Post hote hi sirf **Accepted Qty** stock mein judegi.

---

### Step 4: Customer Order aur GM Approval 🛍️➡️👔
1. **Order Entry (`Orders ➔ Customer Orders`):**
   * Customer ka naam, Sole Product, Colour, Size, Quantity aur Delivery Date dalein.
   * System apne aap BOM check karke bata dega ki is order ke liye **Raw Material Available hai ya Shortage hai**.
   * Order ko **Submit** karein (GM ke paas live notification chali jayegi 🔔).
2. **GM Approval:**
   * GM order check karke **Approve ✅**, **Return for Correction 🔄**, ya **Reject ❌** karenge (remarks ke saath).
   * **Note:** Sirf **Approved** orders hi Production Head ki planning screen par dikhenge.

---

### Step 5: Production Planning, Job Card & Material Issue ⚙️📋
1. **Machine & Shift Planning (`Production ➔ Production Plans`):**
   * Production Head approved order select karke **Machine, Date, Shift, Die/Mould** aur **Planned Qty** assign karenge.
   * Agar machine ki capacity se zyada load dala jayega, toh system **Capacity Overload Warning ⚠️** dikhayega.
2. **Job Card Banana (`Production ➔ Job Cards`):**
   * Floor Manager plan ke against **Job Card** create karenge (auto Job Card Number banega).
3. **Store se Material Issue (`Inventory ➔ Stock Out`):**
   * Store Manager Job Card select karke raw material issue karenge.
   * **Negative Stock Block 🚫:** Available stock se zyada material issue nahi ho payega.
   * Agar shift ke baad kuch raw material bach jaye, toh **Return Material** button se wapas store mein jama kar dein.

---

### Step 6: Production Entry & Shift Closing 👷🌙
1. **Production Reading (`Job Cards`):**
   * Floor Manager / Operator machine par bane hue **Good Output**, **Reject Qty**, aur **Wastage (Reason ke saath)** enter karenge.
2. **Shift Closing (`Production ➔ Shift Closings`):**
   * Har shift khatam hone par Floor Manager shift ka actual output, pending balance aur koi machine/floor issue likh kar **Shift Closing Submit** karenge.
   * Agar shift closing time par submit nahi hui, toh Production Head aur Admin ko **Late Shift Closing Alert 🔔** chala jayega.

---

### Step 7: Packing & Finished Goods 🎁
1. Jab soles ban kar packing department mein aayein, toh `Packing` screen par jakar **Order / Job Card** select karein.
2. **Packed Quantity**, Pack Type (Box/Bag), aur Date enter karein.
3. Packing In-charge entry ko **Approve & Post ✅** karenge — isse **Finished Goods Stock** badh jayega.

---

### Step 8: Final Dispatch 🚚
1. `Dispatch` screen par aapko **Dispatch Pending Orders** ki list dikhegi.
2. Order select karke **Dispatch Quantity** (Partial ya Full), **Vehicle Number**, aur **LR / Transport Details** dalein.
3. **Over-Dispatch Block 🚫:** Available Finished Goods stock ya bachi hui Order quantity se zyada dispatch system allow nahi karega.
4. Entry **Post ✅** karte hi Finished Stock aur Order ka balance apne aap update ho jayega.

---

## 🛡️ 4. Zaroori Security & System Rules (Jo Hamesha Yaad Rakhein)

* **🚫 Koi Bhi Posted Entry Delete Nahi Hoti:** Ek baar koi entry **Post** ho gayi toh use delete nahi kiya ja sakta. Galti sudharne ke liye sirf authorized user **Cancel / Reverse** kar sakta hai, jiska poora record **Stock Ledger** aur **Audit Log** mein save rehta hai.
* **📊 Excel Export & Custom Table:** Har table mein aap columns ko **drag karke aage-peeche** kar sakte hain, left mein **Pin 📌** kar sakte hain, aur **Reports** page se kisi bhi report ko **Excel (`.xlsx`)** mein download kar sakte hain.
* **🔄 Physical Stock Adjustment:** Agar store mein physical counting aur system stock mein farq aaye, toh `Stock Ledger ➔ Adjustment` mein mandatory **Reason** likh kar entry dalein (GM/Admin approval ke baad stock adjust ho jayega).

---

## 🆘 5. Quick Troubleshooting (Agar Koi Dikkat Aaye)

| Problem | Solution |
| :--- | :--- |
| **Order Planning list mein nahi dikh raha** | Check karein ki Customer Order **GM/Approver** se **Approved** hua hai ya nahi. |
| **Stock Out / Issue save nahi ho raha** | Check karein ki aap available stock se zyada quantity toh nahi dal rahe, ya Stock In entry abhi **Draft/Submitted** mein toh nahi padi (use **Post** karein). |
| **Dispatch block ho raha hai** | Pehle **Packing** entry ko **Approve & Post** karein taaki Finished Goods stock badh jaye. |
| **Koi button ya page nahi dikh raha** | Admin se apni **Role / User-wise Permission** check karwayein. |
```

Yeh guide maine aapke liye **`HMQ_USER_GUIDE_README.md`** file mein save kar di hai — aap ise directly download karke ya apne project ke root folder mein `README.md` ke roop mein rakh kar apne factory team aur client ko de sakte hain.