import { useState, useEffect } from "react";
import {
  Bot,
  CircuitBoard,
  Gauge,
  Plus,
  Pencil,
  Check,
  X,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, setDoc } from "firebase/firestore";

const About = () => {
  const { isAdmin } = useAuth();

  const initialTags = [
    "M.Sc. Menoufia Univ. (08/2025–Present)",
    "B.Sc. Tanta Univ. · GPA 3.85",
    "English (Proficient) · Arabic (Native)",
  ];

  const [tags, setTags] = useState<string[]>(initialTags);
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTag, setNewTag] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");
  const [isSavingTag, setIsSavingTag] = useState(false);

  useEffect(() => {
    try {
      const ref = doc(db, "portfolio", "aboutTags");
      const unsubscribe = onSnapshot(
        ref,
        (snap) => {
          if (snap.exists() && Array.isArray(snap.data()?.items)) {
            setTags(snap.data().items as string[]);
          } else {
            setTags(initialTags);
          }
        },
        (error) => {
          console.error("Firestore aboutTags fetch error:", error);
          setTags(initialTags);
        },
      );
      return () => unsubscribe();
    } catch (error) {
      console.error("Firestore aboutTags init error:", error);
      setTags(initialTags);
    }
  }, []);

  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !newTag.trim()) return;

    setIsSavingTag(true);
    try {
      const updated = [...tags, newTag.trim()];
      await setDoc(doc(db, "portfolio", "aboutTags"), { items: updated });
      setNewTag("");
      setIsAddingTag(false);
    } catch (error) {
      console.error("Error adding about tag:", error);
      alert("Failed to save badge. Check Firestore Rules and login status.");
    } finally {
      setIsSavingTag(false);
    }
  };

  const handleStartEdit = (idx: number, currentText: string) => {
    setEditingIndex(idx);
    setEditingText(currentText);
  };

  const handleSaveEdit = async (idx: number) => {
    if (!isAdmin || !editingText.trim()) return;

    setIsSavingTag(true);
    try {
      const updated = tags.map((item, i) =>
        i === idx ? editingText.trim() : item,
      );
      await setDoc(doc(db, "portfolio", "aboutTags"), { items: updated });
      setEditingIndex(null);
      setEditingText("");
    } catch (error) {
      console.error("Error updating about tag:", error);
      alert("Failed to update badge. Check Firestore Rules and login status.");
    } finally {
      setIsSavingTag(false);
    }
  };

  const handleDeleteTag = async (idxToRemove: number) => {
    if (!isAdmin) return;
    try {
      const updated = tags.filter((_, idx) => idx !== idxToRemove);
      await setDoc(doc(db, "portfolio", "aboutTags"), { items: updated });
    } catch (error) {
      console.error("Error deleting about tag:", error);
      alert("Failed to delete badge. Check Firestore Rules and login status.");
    }
  };
  const highlights = [
    {
      icon: Bot,
      title: "Robotics & Automation",
      description:
        "Assembling SCARA robots, InMoov bionic hands, and underwater ROV systems with custom control",
    },
    {
      icon: CircuitBoard,
      title: "Embedded & PCB Design",
      description:
        "Developing custom PCBs, ESP32-CAM IoT pipelines, Arduino firmware, and Embedded Linux systems",
    },
    {
      icon: Gauge,
      title: "CAD & System Simulation",
      description:
        "Modeling and validating mechanical & control performance with SolidWorks, MATLAB, Ansys & Proteus",
    },
  ];

  return (
    <section id="about" className="py-20 md:py-32 relative overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="mb-4">
              About <span className="gradient-text">Me</span>
            </h2>
            <div className="w-20 h-1 bg-gradient-to-r from-primary to-accent mx-auto mb-8 rounded-full" />
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-center mb-12">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="space-y-4"
            >
              <p className="text-lg text-muted-foreground leading-relaxed">
                I'm a dedicated Mechatronics Engineer and Teaching Assistant at
                New Mansoura University (NMU) with a robust background in
                robotics, automation, and control systems.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Currently pursuing my Master of Engineering Sciences in
                Industrial Electronics and Control at Menoufia University, after
                graduating from Tanta University with a B.S. in Mechatronics
                Engineering (GPA 3.85).
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                I specialize in designing, developing, and integrating
                mechanical CAD systems (SolidWorks), custom PCBs (Proteus,
                LT-SPICE), and embedded firmware (C, C++, Python, ROS 2,
                Embedded Linux) from concept to deployment.
              </p>
              <div className="pt-2 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {tags.map((tag, idx) =>
                    isAdmin && editingIndex === idx ? (
                      <div
                        key={idx}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Input
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="h-8 text-xs w-56"
                        />
                        <Button
                          type="button"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleSaveEdit(idx)}
                          disabled={isSavingTag}
                          title="Save"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          onClick={() => setEditingIndex(null)}
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    ) : (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/10 text-primary border border-primary/30"
                      >
                        <span>{tag}</span>

                        {isAdmin && (
                          <span className="inline-flex items-center gap-1 ml-1 pl-1.5 border-l border-primary/30">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(idx, tag)}
                              className="hover:text-foreground transition-colors"
                              title="Edit"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTag(idx)}
                              className="hover:text-destructive transition-colors"
                              title="Delete"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        )}
                      </span>
                    ),
                  )}

                  {isAdmin && !isAddingTag && (
                    <button
                      type="button"
                      onClick={() => setIsAddingTag(true)}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-dashed border-primary/50 text-primary hover:bg-primary/10 transition-colors"
                      title="Add new badge"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {isAdmin && isAddingTag && (
                  <form
                    onSubmit={handleAddTag}
                    className="flex items-center gap-2"
                  >
                    <Input
                      placeholder="e.g. ROS 2 Certified"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      className="h-8 text-xs max-w-xs"
                    />
                    <Button
                      type="submit"
                      size="sm"
                      className="h-8 text-xs"
                      disabled={isSavingTag}
                    >
                      {isSavingTag ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        "Save"
                      )}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-8 text-xs"
                      onClick={() => {
                        setIsAddingTag(false);
                        setNewTag("");
                      }}
                    >
                      Cancel
                    </Button>
                  </form>
                )}
              </div>
            </motion.div>

            <div className="grid gap-4">
              {highlights.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.5, delay: index * 0.15 }}
                  whileHover={{ y: -5 }}
                >
                  <Card className="bg-card border-border hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition-colors duration-300 group">
                    <CardContent className="p-5 md:p-6 flex items-start gap-4">
                      <div className="p-3 bg-primary/10 rounded-lg shrink-0 group-hover:scale-110 group-hover:bg-primary/20 transition-all duration-300">
                        <item.icon className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold mb-1.5 group-hover:text-primary transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
