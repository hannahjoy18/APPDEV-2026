# TechnoLogs Project Manifesto

## 1. Project Title & One-Liner
**Project Title:** TechnoLogs: A Hybrid Web Management System for Cellphone Repair and Accessories Shops  
**One-Liner:** A web-based management application that digitizes and modernizes small cellphone repair shops, efficiently tracking inventory, sales, and repairs.

---

## 2. The Problem Statement
**For:** Small-scale businesses in San Gabriel  
**Who wants to:** Modernize their inventory, repair records, and sales management  
**Our project is:** An inventory and point-of-sale web application  
**That provides:** A centralized, organized, and real-time system to manage repair jobs, inventory, sales transactions, and customer communication—reducing manual errors and improving efficiency.

---

## 3. User Persona
**Name:** Paolo Santos  
**Role/Situation:** Owner and main technician of a small cellphone repair shop, handling repairs, inventory, and sales manually.  

**Goals:**  
- Organize repair records, sales, and inventory in one system  
- Save time while managing both technical and business tasks  
- Monitor income and stock levels easily  
- Provide faster and more efficient service to customers  

**Frustrations:**  
- Difficulty managing repairs and sales simultaneously  
- Manual recording that leads to errors or lost data  
- No real-time updates on inventory or transactions  
- Feeling overwhelmed by multiple tasks  

---

## 4. Feature Prioritization (The MoSCoW Method)

**Must Have (MVP Launch-Critical):**  
- User registration and login  
- Repair appointment requests  
- Repair status tracking (Pending, In Progress, Completed)  
- Inventory and sales recording  

**Should Have (Important, but not for V1):**  
- Image/video upload for device issues  
- Customer notifications  
- Report generation  
- Technician preliminary assessment  

**Could Have (Nice Additions for the Future):**  
- Online payment integration  
- Customer feedback system  
- Multi-branch support  
- Chat support feature  

**Won’t Have (Explicitly Out of Scope):**  
- AI chatbot  
- E-commerce marketplace  
- Home delivery service  
- AI-based repair diagnosis  
- Cryptocurrency payments  

---

## 5. Core User Flow
**Main Flow:**  
1. Customer registers/logs in  
2. Customer submits a repair request with details  
3. System stores the request  
4. Technician reviews request and updates repair status  
5. System notifies the customer of updates  
6. Customer receives repaired device  
7. Admin records sale and updates inventory  

**BPMN Diagram:**  
![Core User Flow](BPMN.png)  

---

## 6. High-Level Data Schema

**Data Models:**  

**Model 1: User**  
Attributes: id, username, email, password, role, created_at  

**Model 2: User Profile**  
Attributes: profile_id, user_id, full_name, contact_number, address, additional_info  

**Model 3: Shop**  
Attributes: shop_id, shop_name, address, contact_number, owner_id, created_at  

**Model 4: Repair Request**  
Attributes: request_id, shop_id, customer_id, technician_id, device_type, issue_description, media_file, status, technician_notes, created_at  

**Model 5: Inventory Item**  
Attributes: item_id, shop_id, item_name, category, quantity, price  

**Model 6: Sales Transaction**  
Attributes: transaction_id, shop_id, customer_id, staff_id, total_amount, payment_method, transaction_date  

**Model 7: Sales Item**  
Attributes: sales_item_id, transaction_id, item_id, quantity, price  

**Data Schema Diagram:**  
![High-Level Data Schema](TECHNOLOGS_ERD.png)  

---

## 7. Proposed Tech Stack
- **Frontend:** ReactJS, HTML, CSS, JavaScript  
- **Backend:** Spring Boot (Java), Django, PHP  
- **Database:** PostgreSQL  
- **API:** REST API  
- **Prototyping Tool:** Figma  

---

## 8. MVP Milestone Tracker (6 Weeks)
- **Week 1:** Project planning, system design, and UI mockups in Figma  
- **Week 2:** Database design and user authentication system  
- **Week 3:** Repair request and status tracking module  
- **Week 4:** Inventory and sales management module  
- **Week 5:** Notification system and report generation  
- **Week 6:** System testing, debugging, and documentation  

---

## 9. Definition of Done
- All core MVP features are implemented  
- System runs without major bugs  
- Users can complete main tasks successfully  
- Project documentation is complete  
- User data is securely stored and backed up