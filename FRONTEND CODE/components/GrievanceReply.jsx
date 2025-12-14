import React, { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

const GrievanceReply = () => {
  const [text, setText] = useState("");
  const [tone, setTone] = useState("empathetic");
  const [department, setDepartment] = useState("hr");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    setReply("");
    try {
      const response = await axios.post("http://127.0.0.1:8000/generate-reply", {
        text,
        tone,
        department,
      });
      setReply(response.data.reply);
    } catch (err) {
      setError("Error: Unable to generate reply.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-xl w-full mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6 text-center">Grievance Redressal Replier</h1>

      <Card className="mb-4 shadow-xl">
        <CardContent className="space-y-4 mt-4">
          <Textarea
            rows={4}
            placeholder="Enter your grievance here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">Tone</label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["empathetic", "formal", "assertive", "apologetic", "professional", "friendly"].map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">Department</label>
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["hr", "it", "payroll", "finance", "administration"].map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button className="w-full" onClick={handleSubmit} disabled={loading}>
            {loading ? "Generating..." : "Generate Reply"}
          </Button>
        </CardContent>
      </Card>

      {reply && (
        <Card className="shadow-md">
          <CardContent className="p-4">
            <h2 className="font-semibold text-lg mb-2">Generated Reply:</h2>
            <p className="whitespace-pre-line text-gray-800">{reply}</p>
          </CardContent>
        </Card>
      )}

      {error && <p className="text-red-600 mt-2 text-center">{error}</p>}
    </motion.div>
  );
};

export default GrievanceReply;