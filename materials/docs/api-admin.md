### **🧩 CRUD Admin**

#### **1️⃣ Create Admin**

- **Endpoint:** `POST /api/admins`
- **Deskripsi:** Menambahkan data admin baru dengan role otomatis `ADMIN`.
- **Body (JSON):**

```json
{
  "nama": "Admin Baru",
  "username": "adminbaru",
  "password": "12345"
}
```

**📄 Docs:**
Hasil pengujian endpoint create admin pada Postman berhasil menambahkan data baru ke database dengan role `ADMIN`.
![Create Admin](../images/backend/create_admin.png)

---

#### **2️⃣ Read Admin**

- **Endpoint:** `GET /api/admins`
- **Deskripsi:** Mengambil semua data admin yang terdaftar di sistem.
- **Response (JSON):**

```json
[
  {
    "id": 1,
    "nama": "Admin Utama",
    "username": "adminutama",
    "role": "ADMIN"
  },
  {
    "id": 2,
    "nama": "Admin Baru",
    "username": "adminbaru",
    "role": "ADMIN"
  }
]
```

**📄 Docs:**
Hasil pengujian endpoint read admin pada Postman menampilkan seluruh data admin dari database.
![Read Admin](../images/backend/read_admin.png)

---

#### **3️⃣ Read Admin by ID**

- **Endpoint:** `GET /api/admins/{id}`
- **Deskripsi:** Mengambil data admin berdasarkan `id` tertentu.
- **Response (JSON):**

```json
{
  "id": 1,
  "nama": "Admin Utama",
  "username": "adminutama",
  "role": "ADMIN"
}
```

**📄 Docs:**
Hasil pengujian endpoint read admin by id pada Postman berhasil menampilkan data admin dengan `id` yang diminta.
![Read Admin by ID](../images/backend/read_admin_by_id.png)

---

#### **4️⃣ Update Admin**

- **Endpoint:** `PUT /api/admins/{id}`
- **Deskripsi:** Memperbarui data admin berdasarkan `id`.
- **Body (JSON):**

```json
{
  "nama": "Admin Update",
  "username": "adminupdate",
  "password": "67890"
}
```

**📄 Docs:**
Hasil pengujian endpoint update admin pada Postman berhasil memperbarui data admin sesuai dengan `id` yang diberikan.
![Update Admin](../images/backend/update_admin.png)

---

#### **5️⃣ Delete Admin**

- **Endpoint:** `DELETE /api/admins/{id}`
- **Deskripsi:** Menghapus data admin berdasarkan `id` dari database.

**📄 Docs:**
Hasil pengujian endpoint delete admin pada Postman berhasil menghapus data admin dengan `id` tertentu dari database.
![Delete Admin](../images/backend/delete_admin.png)
