import { useState, useEffect, type ReactNode } from "react";
import {
  Plus,
  X,
  Loader2,
  Box,
  Bot,
  Cpu,
  Code2,
  Laptop,
  Users,
  Languages,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, setDoc } from "firebase/firestore";

interface Skill {
  name: string;
  level?: number;
}

interface SkillCategory {
  category: string;
  titleWhite?: string;
  titleBlue?: string;
  skills: Skill[];
}

const categoryIcons: Record<string, ReactNode> = {
  "CAD Software": <Box className="w-4 h-4" />,
  "Robotics & Control Skills": <Bot className="w-4 h-4" />,
  "PCB & Circuit Simulation": <Cpu className="w-4 h-4" />,
  "Embedded & Programming": <Code2 className="w-4 h-4" />,
  "General Computer Skills": <Laptop className="w-4 h-4" />,
  "Soft Skills & Language Skills": <Users className="w-4 h-4" />,
};

const initialCategories: SkillCategory[] = [
  {
    category: "CAD Software",
    titleWhite: "CAD",
    titleBlue: "Software",
    skills: [{ name: "SolidWorks" }, { name: "Fusion 360" }],
  },
  {
    category: "Robotics & Control Skills",
    titleWhite: "Robotics &",
    titleBlue: "Control Skills",
    skills: [
      { name: "ROS 2" },
      { name: "MATLAB & Simulink" },
      { name: "Control Systems" },
      { name: "Ansys" },
    ],
  },
  {
    category: "PCB & Circuit Simulation",
    titleWhite: "PCB &",
    titleBlue: "Circuit Simulation",
    skills: [
      { name: "Altium" },
      { name: "EasyEDA" },
      { name: "Eagle" },
      { name: "Proteus" },
      { name: "LTspice" },
      { name: "Ngspice" },
    ],
  },
  {
    category: "Embedded & Programming",
    titleWhite: "Embedded &",
    titleBlue: "Programming",
    skills: [
      { name: "C / C++ & Arduino" },
      { name: "Python" },
      { name: "ESP32-CAM & IoT" },
      { name: "Embedded Linux" },
    ],
  },
  {
    category: "General Computer Skills",
    titleWhite: "General",
    titleBlue: "Computer Skills",
    skills: [
      { name: "Microsoft Excel" },
      { name: "Microsoft Word" },
      { name: "Google Apps Script" },
    ],
  },
  {
    category: "Soft Skills & Language Skills",
    titleWhite: "Soft Skills & ",
    titleBlue: "Language Skills",
    skills: [
      { name: "Problem Solving" },
      { name: "Teamwork" },
      { name: "Communication" },
      { name: "Time Management" },
      { name: "Arabic (Native)" },
      { name: "English (Professional)" },
    ],
  },
];

const getSplitTitle = (cat: SkillCategory) => {
  if (cat.titleWhite !== undefined || cat.titleBlue !== undefined) {
    return {
      white: cat.titleWhite ?? "",
      blue: cat.titleBlue ?? "",
    };
  }
  const parts = cat.category.trim().split(" ");
  if (parts.length <= 1) {
    return { white: cat.category, blue: "" };
  }
  return {
    white: parts[0],
    blue: parts.slice(1).join(" "),
  };
};

const Skills = () => {
  const { isAdmin } = useAuth();

  const [categories, setCategories] =
    useState<SkillCategory[]>(initialCategories);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [newSkillName, setNewSkillName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    try {
      const skillsDocRef = doc(db, "portfolio", "skills");
      const unsubscribe = onSnapshot(
        skillsDocRef,
        (docSnap) => {
          if (docSnap.exists() && docSnap.data()?.categories) {
            setCategories(docSnap.data().categories as SkillCategory[]);
          } else {
            setCategories(initialCategories);
          }
        },
        (error) => {
          console.error("Firestore skills fetch error:", error);
          setCategories(initialCategories);
        },
      );

      return () => unsubscribe();
    } catch (e) {
      console.error(e);
      setCategories(initialCategories);
    }
  }, []);

  const handleAddSkill = async (categoryName: string) => {
    if (!isAdmin) {
      alert("Unauthorized! Only admin can add skills.");
      return;
    }

    if (!newSkillName.trim()) return;

    const updatedCategories = categories.map((cat) => {
      if (cat.category === categoryName) {
        return {
          ...cat,
          skills: [...cat.skills, { name: newSkillName.trim() }],
        };
      }
      return cat;
    });

    setIsSaving(true);
    try {
      await setDoc(doc(db, "portfolio", "skills"), {
        categories: updatedCategories,
      });
      setNewSkillName("");
      setActiveCategory(null);
    } catch (error) {
      console.error("Error adding skill:", error);
      alert("Failed to save skill to Firestore.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSkill = async (
    categoryName: string,
    skillIndex: number,
  ) => {
    if (!isAdmin) return;

    if (!window.confirm("Are you sure you want to delete this skill?")) {
      return;
    }

    const updatedCategories = categories.map((cat) => {
      if (cat.category === categoryName) {
        return {
          ...cat,
          skills: cat.skills.filter((_, idx) => idx !== skillIndex),
        };
      }
      return cat;
    });

    try {
      await setDoc(doc(db, "portfolio", "skills"), {
        categories: updatedCategories,
      });
    } catch (error) {
      console.error("Error deleting skill:", error);
      alert("Failed to delete skill from Firestore.");
    }
  };

  return (
    <section
      id="skills"
      className="py-20 md:py-32 bg-card/30 relative overflow-hidden"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-14"
          >
            <h2 className="mb-4">
              Technical <span className="gradient-text">Skills</span>
            </h2>
            <div className="w-20 h-1 bg-gradient-to-r from-primary to-accent mx-auto mb-8 rounded-full" />
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Engineering tools and professional strengths.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category, catIndex) => {
              const { white, blue } = getSplitTitle(category);
              const isLoneLastCard =
                categories.length % 3 === 1 &&
                catIndex === categories.length - 1;

              return (
                <motion.div
                  key={category.category}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.5, delay: catIndex * 0.06 }}
                  className={
                    isLoneLastCard ? "sm:col-span-2 lg:col-span-3" : ""
                  }
                >
                  <Card className="group/card relative overflow-hidden h-full rounded-2xl bg-card/70 backdrop-blur-sm border border-border/70 hover:border-primary/50 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300">
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300" />

                    <CardContent className="p-6 flex flex-col h-full">
                      <div
                        className={
                          isLoneLastCard
                            ? "flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5"
                            : "flex flex-col"
                        }
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                              {categoryIcons[category.category] ?? (
                                <Code2 className="w-4 h-4" />
                              )}
                            </div>
                            <h3 className="text-base md:text-lg font-bold tracking-normal">
                              {white && (
                                <span className="text-foreground">
                                  {white}{" "}
                                </span>
                              )}
                              {blue && (
                                <span className="text-primary">{blue}</span>
                              )}
                            </h3>
                          </div>

                          <span className="text-xs font-medium text-muted-foreground bg-muted/60 px-2.5 py-0.5 rounded-full shrink-0">
                            {category.skills.length}
                          </span>
                        </div>

                        <div
                          className={`flex flex-wrap gap-2.5 ${
                            isLoneLastCard ? "lg:justify-end" : "mt-5"
                          } ${isAdmin ? "mb-5" : ""}`}
                        >
                          {category.skills.map((skill, index) => (
                            <motion.span
                              key={`${skill.name}-${index}`}
                              initial={{ opacity: 0, scale: 0.95 }}
                              whileInView={{ opacity: 1, scale: 1 }}
                              viewport={{ once: true }}
                              transition={{
                                duration: 0.3,
                                delay: index * 0.04,
                              }}
                              className="group inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/[0.08] px-3.5 py-1.5 text-xs md:text-sm font-medium text-primary dark:text-blue-100 hover:border-primary/60 hover:bg-primary/20 hover:-translate-y-0.5 transition-all duration-200"
                            >
                              <span>{skill.name}</span>

                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteSkill(category.category, index)
                                  }
                                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                                  title="Delete skill"
                                  aria-label={`Delete ${skill.name}`}
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </motion.span>
                          ))}
                        </div>
                      </div>

                      {isAdmin && (
                        <div className="mt-auto pt-4 border-t border-border/50">
                          {activeCategory === category.category ? (
                            <div className="space-y-3 p-3 bg-background/60 rounded-lg border border-border animate-fade-in">
                              <Input
                                placeholder="Skill name (e.g. Docker)"
                                value={newSkillName}
                                onChange={(e) =>
                                  setNewSkillName(e.target.value)
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    handleAddSkill(category.category);
                                  }
                                }}
                                className="text-sm h-9"
                              />
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    handleAddSkill(category.category)
                                  }
                                  disabled={isSaving}
                                >
                                  {isSaving ? (
                                    <>
                                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                                      Saving...
                                    </>
                                  ) : (
                                    "Save"
                                  )}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setActiveCategory(null);
                                    setNewSkillName("");
                                  }}
                                  disabled={isSaving}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setActiveCategory(category.category)
                              }
                              className="w-full text-muted-foreground hover:text-primary border border-dashed border-border hover:border-primary"
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              Add Skill (Admin)
                            </Button>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
