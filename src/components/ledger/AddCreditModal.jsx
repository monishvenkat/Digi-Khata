import { X } from "lucide-react";

function AddCreditModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-xl">

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            Add Credit
          </h2>

          <button onClick={onClose}>
            <X />
          </button>
        </div>

        <form className="space-y-5">

          <div>
            <label className="block text-sm mb-2">
              Customer
            </label>

            <input
              className="w-full border rounded-xl p-3"
              defaultValue="Ramesh Kumar"
            />
          </div>

          <div>
            <label className="block text-sm mb-2">
              Amount
            </label>

            <input
              type="number"
              placeholder="₹ 0"
              className="w-full border rounded-xl p-3"
            />
          </div>

          <div>
            <label className="block text-sm mb-2">
              Description
            </label>

            <textarea
              rows="3"
              placeholder="Rice, Milk..."
              className="w-full border rounded-xl p-3"
            />
          </div>

          <div>
            <label className="block text-sm mb-2">
              Date
            </label>

            <input
              type="date"
              className="w-full border rounded-xl p-3"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl border"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-5 py-3 rounded-xl bg-green-600 text-white hover:bg-green-700"
            >
              Save Credit
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}

export default AddCreditModal;