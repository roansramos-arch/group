/* ==========================================
    1. LINKED LIST IMPLEMENTATION
 ========================================== */
 class Node {
     constructor(medicine) {
         this.data = medicine;
         this.next = null;
     }
 }
 class MedicineLinkedList {
     constructor() {
         this.head = null;
     }
     add(medicine) {
         const newNode = new Node(medicine);
         if (!this.head) {
             this.head = newNode;
             return;
         }
         let current = this.head;
         while (current.next) {
             current = current.next;
         }
         current.next = newNode;
     }
     toArray() {
         const arr = [];
         let current = this.head;
         while (current) {
             arr.push(current.data);
             current = current.next;
         }
         return arr;
     }
     updateQuantity(code, newQty) {
         let current = this.head;
         while (current) {
             if (current.data.code === code) {
                 current.data.quantity = newQty;
                 return true;
             }
             current = current.next;
         }
         return false;
     }
     findByCode(code) {
         let current = this.head;
         while (current) {
             if (current.data.code === code) {
                 return current.data;
             }
             current = current.next;
         }
         return null;
     }
 }
 /* ==========================================
    2. QUEUE IMPLEMENTATION (FIFO)
 ========================================== */
 class RequestQueue {
     constructor() {
         this.items = [];
     }
     enqueue(request) {
         this.items.push(request);
     }
     dequeue() {
         if (this.items.length === 0) {
             return null;
         }
         return this.items.shift();
     }
     toArray() {
         return [...this.items];
     }
 }
 /* ==========================================
    3. INITIALIZE SYSTEM
 ========================================== */
 const inventoryList = new MedicineLinkedList();
 const clinicQueue = new RequestQueue();
 let showOnlyLowStock = false;
 /* ==========================================
    4. SAVE AND LOAD DATA
 ========================================== */
 function saveData() {
     localStorage.setItem(
         "clinicMedicines",
         JSON.stringify(inventoryList.toArray())
     );
     localStorage.setItem(
         "clinicRequests",
         JSON.stringify(clinicQueue.toArray())
     );
 }
 function loadData() {
     const savedMedicines = JSON.parse(
         localStorage.getItem("clinicMedicines") || "null"
     );
     const savedRequests = JSON.parse(
         localStorage.getItem("clinicRequests") || "null"
     );
     if (savedMedicines) {
         savedMedicines.forEach(item => inventoryList.add(item));
     } else {
         loadSampleMedicines();
     }
     if (savedRequests) {
         savedRequests.forEach(item => clinicQueue.enqueue(item));
     }
 }
 /* ==========================================
    5. SAMPLE MEDICINE INVENTORY
 ========================================== */
 function loadSampleMedicines() {
     inventoryList.add({
         code: "CLN-01",
         name: "Paracetamol 500mg",
         quantity: 45,
         exp: "2027-08-15"
     });
     inventoryList.add({
         code: "CLN-02",
         name: "Povidone-Iodine",
         quantity: 6,
         exp: "2026-12-10"
     });
     inventoryList.add({
         code: "CLN-03",
         name: "Sterile Gauze Pads",
         quantity: 30,
         exp: "2028-03-20"
     });
     inventoryList.add({
         code: "CLN-04",
         name: "Cetirizine 10mg",
         quantity: 4,
         exp: "2027-01-12"
     });
     saveData();
 }
 /* ==========================================
    6. MEDICINE STATUS
 ========================================== */
 function getMedicineStatus(item) {
     const today = new Date();
     today.setHours(0, 0, 0, 0);
     const expiration = new Date(item.exp + "T00:00:00");
     if (expiration < today) {
         return ["Expired", "badge-expired"];
     }
     if (item.quantity < 10) {
         return ["Low Stock", "badge-low"];
     }
     return ["Available", "badge-ok"];
 }
 /* ==========================================
    7. RENDER INVENTORY TABLE
 ========================================== */
 function renderTable(dataArray) {
     const tbody = document.getElementById(
         "inventoryTableBody"
     );
     tbody.innerHTML = "";
     if (dataArray.length === 0) {
         tbody.innerHTML = `
             <tr>
                 <td colspan="6" class="empty-message">
                     No medicines found.
                 </td>
             </tr>
         `;
         return;
     }
     dataArray.forEach(item => {
         const row = document.createElement("tr");
         const [status, badgeClass] =
             getMedicineStatus(item);
         if (status === "Low Stock") {
             row.classList.add("low-stock");
         }
         const values = [
             item.code,
             item.name,
             item.quantity,
             item.exp,
             `<span class="badge ${badgeClass}">${status}</span>`,
             `<button class="small-btn" onclick="updateStockPrompt('${item.code}')">Edit</button>`
         ];
         values.forEach(text => {
             const td = document.createElement("td");
             td.innerHTML = text;
             row.appendChild(td);
         });
         tbody.appendChild(row);
     });
 }
 /* ==========================================
    8. RENDER DASHBOARD STATS
 ========================================== */
 function renderDashboard() {
     const allMed = inventoryList.toArray();
     const today = new Date();
     today.setHours(0,0,0,0);
     let total = allMed.length;
     let low = 0;
     let expired = 0;
     allMed.forEach(m => {
         const expDate = new Date(m.exp + "T00:00:00");
         if(m.quantity < 10) low++;
         if(expDate < today) expired++;
     });
     document.getElementById("totalMedicines").textContent = total;
     document.getElementById("lowStock").textContent = low;
     document.getElementById("pendingRequests").textContent = clinicQueue.toArray().length;
     document.getElementById("expiredMedicines").textContent = expired;
 }
 /* ==========================================
    9. RENDER REQUEST QUEUE TABLE
 ========================================== */
 function renderRequestTable() {
     const tbody = document.getElementById("requestTableBody");
     const requests = clinicQueue.toArray();
     tbody.innerHTML = "";
     if(requests.length === 0){
         tbody.innerHTML = `<tr><td colspan="5">No pending requests</td></tr>`;
         return;
     }
     requests.forEach((req, index) => {
         const row = document.createElement("tr");
         row.innerHTML = `
             <td>${req.requester}</td>
             <td>${req.medicine}</td>
             <td>${req.qty}</td>
             <td>${req.purpose}</td>
             <td class="request-action">
                 <button class="small-btn" onclick="acceptRequest(${index})">Accept</button>
                 <button class="small-btn" onclick="rejectRequest(${index})">Reject</button>
             </td>
         `;
         tbody.appendChild(row);
     })
 }
 /* ==========================================
    10. UPDATE STOCK
 ========================================== */
 function updateStockPrompt(code) {
     const newQty = prompt("Enter new quantity:");
     if(newQty !== null && !isNaN(newQty)){
         inventoryList.updateQuantity(code, parseInt(newQty));
         saveData();
         refreshAll();
     }
 }
 /* ==========================================
    11. ACCEPT / REJECT REQUEST
 ========================================== */
 function acceptRequest(index) {
     clinicQueue.dequeue();
     saveData();
     refreshAll();
 }
 function rejectRequest(index) {
     clinicQueue.dequeue();
     saveData();
     refreshAll();
 }
 /* ==========================================
    12. REFRESH ALL DISPLAY
 ========================================== */
 function refreshAll() {
     let list = inventoryList.toArray();
     if(showOnlyLowStock){
         list = list.filter(x => x.quantity < 10);
     }
     renderTable(list);
     renderDashboard();
     renderRequestTable();
 }
 /* ==========================================
    13. EVENT LISTENERS
 ========================================== */
 document.getElementById("addMedicineForm").addEventListener("submit", function(e){
     e.preventDefault();
     const newMed = {
         code: document.getElementById("medCode").value,
         name: document.getElementById("medName").value,
         quantity: parseInt(document.getElementById("medQuantity").value),
         exp: document.getElementById("medExpiry").value
     };
     inventoryList.add(newMed);
     saveData();
     this.reset();
     refreshAll();
 })
 document.getElementById("requestForm").addEventListener("submit", function(e){
     e.preventDefault();
     const newReq = {
         requester: document.getElementById("requesterName").value,
         medicine: document.getElementById("requestedMedicine").value,
         qty: parseInt(document.getElementById("requestQuantity").value),
         purpose: document.getElementById("requestPurpose").value
     };
     clinicQueue.enqueue(newReq);
     saveData();
     this.reset();
     refreshAll();
 })
 document.getElementById("lowStockButton").addEventListener("click", function(){
     showOnlyLowStock = true;
     refreshAll();
 })
 document.getElementById("showAllButton").addEventListener("click", function(){
     showOnlyLowStock = false;
     refreshAll();
 })
 document.getElementById("searchMedicine").addEventListener("input", function(){
     const keyword = this.value.toLowerCase();
     let list = inventoryList.toArray();
     if(showOnlyLowStock) list = list.filter(x => x.quantity < 10);
     const filtered = list.filter(item =>
         item.name.toLowerCase().includes(keyword) || item.code.toLowerCase().includes(keyword)
     )
     renderTable(filtered);
 })
 /* ==========================================
    14. START THE SYSTEM
 ========================================== */
 loadData();
 refreshAll();