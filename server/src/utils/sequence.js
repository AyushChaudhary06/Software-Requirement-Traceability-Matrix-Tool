export async function nextCode(Model, project, field, prefix) {
  const count = await Model.countDocuments({ project });
  return `${prefix}-${String(count + 1).padStart(3, "0")}`;
}
