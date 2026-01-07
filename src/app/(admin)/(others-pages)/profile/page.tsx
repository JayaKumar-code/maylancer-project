"use client";

import { useEffect, useState } from "react";

type Product = {
  _id: string;
  name: string;
  price: number;
  category: string;
};

export default function ProductCRUDPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState({
    name: "",
    price: "",
    category: "",
  });
  const [editId, setEditId] = useState<string | null>(null);

  // ================= READ =================
  const loadProducts = async () => {
    const res = await fetch("/api/products", {
      cache: "no-store",
    });
    const data = await res.json();
    setProducts(data);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // ================= CREATE + UPDATE =================
  const submit = async () => {
    if (!form.name || !form.price || !form.category) {
      alert("All fields required");
      return;
    }

    const url = editId
      ? `/api/products/${editId}`
      : "/api/products";

    const method = editId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: form.name,
        price: Number(form.price),
        category: form.category,
      }),
    });

    if (!res.ok) {
      alert(method + " failed");
      return;
    }

    setForm({ name: "", price: "", category: "" });
    setEditId(null);
    await loadProducts();
  };

  // ================= DELETE =================
  const remove = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      alert("Delete failed");
      return;
    }

    await loadProducts();
  };

  // ================= EDIT =================
  const edit = (p: Product) => {
    setForm({
      name: p.name,
      price: p.price.toString(),
      category: p.category,
    });
    setEditId(p._id);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Product CRUD</h1>

      {/* FORM */}
      <div className="flex gap-2 mb-6">
        <input
          className="border p-2"
          placeholder="Name"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />
        <input
          className="border p-2"
          placeholder="Price"
          value={form.price}
          onChange={(e) =>
            setForm({ ...form, price: e.target.value })
          }
        />
        <input
          className="border p-2"
          placeholder="Category"
          value={form.category}
          onChange={(e) =>
            setForm({ ...form, category: e.target.value })
          }
        />
        <button
          onClick={submit}
          className="bg-blue-600 text-white px-4"
        >
          {editId ? "Update" : "Add"}
        </button>
      </div>

      {/* TABLE */}
      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2">Name</th>
            <th className="p-2">Price</th>
            <th className="p-2">Category</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p._id} className="border">
              <td className="p-2">{p.name}</td>
              <td className="p-2">{p.price}</td>
              <td className="p-2">{p.category}</td>
              <td className="p-2">
                <button
                  className="text-blue-600 mr-3"
                  onClick={() => edit(p)}
                >
                  Edit
                </button>
                <button
                  className="text-red-600"
                  onClick={() => remove(p._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}

          {products.length === 0 && (
            <tr>
              <td
                colSpan={4}
                className="p-4 text-center text-gray-500"
              >
                No products found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
