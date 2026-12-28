# KalaKrit Role & Permissions Architecture (ROLES.md)

This document specifies the access control, authentication, and routing rules across the KalaKrit platform.

## 1. User Roles

| Role | Target Persona | Registration Method | Capabilities | Default Landing Route |
| :--- | :--- | :--- | :--- | :--- |
| **CUSTOMER** | Craft Patrons / Buyers | Public Modal &rarr; Customer Tab &rarr; Register | Browse catalog, Add to Cart, Wishlist, Checkout via Razorpay/COD, Track Orders, Ask Sahayak, Leave Reviews | `/marketplace` |
| **ARTISAN** | Traditional Handicraft Artisans | Public Modal &rarr; Artisan Tab &rarr; Register (Voice/Text Bio) | Browse catalog, Artisan Studio (AI Product Wizard, Photo QC, Pricing Explainer, Story Generation), Track Received Orders | `/artisan/dashboard` |
| **ADMIN** | Trust, Safety & Governance Team | **Pre-seeded Only** (No public registration) | Manage Settings (GST, Shipping, AI Caps), Audit Moderation Logs, Approve/Reject Artisans & Products | `/admin` |

---

## 2. Public Authentication Modal (3 Tabs)

The public modal presents 3 clearly segregated authentication tabs:
1. **Customer Tab**:
   - Offers **Sign In** and **Create Account**.
   - Requires valid email & password.
   - Enforces `expectedRole: 'CUSTOMER'` on login.
2. **Artisan Tab**:
   - Offers **Sign In** and **Create Account**.
   - Registration includes voice/text bio in mother tongue, Indian state/district selection, and AI Trust & Safety evaluation.
   - Enforces `expectedRole: 'ARTISAN'` on login.
3. **Admin Tab**:
   - **Sign In Only** (registration is strictly disabled/restricted).
   - Enforces `expectedRole: 'ADMIN'` on login.
   - Stricter sliding-window rate limit (5 attempts per 15 minutes).

---

## 3. Server-Side Role Verification & 403 Rejection

The login endpoint `POST /api/auth/login` verifies role authorization server-side across **all three directions**:
- If an **Artisan** attempts to log in via the **Admin** tab &rarr; **HTTP 403** with message:
  ```json
  {
    "success": false,
    "error": {
      "message": "Invalid credentials for this account type.",
      "statusCode": 403
    }
  }
  ```
- If a **Customer** attempts to log in via the **Artisan** or **Admin** tab &rarr; **HTTP 403** with `"Invalid credentials for this account type."`.
- If an **Admin** attempts to log in via the **Customer** or **Artisan** tab &rarr; **HTTP 403** with `"Invalid credentials for this account type."`.
- Invalid password on existing user returns **HTTP 401** (`"Invalid email or password."`).

---

## 4. Admin Header & Portal Isolation

- Upon successful admin authentication, the application navigates immediately to `/admin`.
- When `currentUser.role === 'ADMIN'`, the global header removes all marketplace navigation (Catalog, Studio, Sahayak chat, Cart, Language toggle).
- The admin header strictly displays:
  - Left: **Shield Icon + "Admin Console"**
  - Right: **"Logout" button**

---

## 5. Seeded Credentials

| Account Role | Email | Password |
| :--- | :--- | :--- |
| **ADMIN** | `admin@kalakrit.in` | `Admin#KalaKrit!Secure` |
| **ARTISAN** | `artisan@kalakrit.in` | `Artisan#KalaKrit!Craft` |
| **CUSTOMER** | `customer@kalakrit.in` | `Customer#KalaKrit!Shop` |

