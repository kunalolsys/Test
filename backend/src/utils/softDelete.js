export async function softDelete(
  Model,
  id,
  actorId,
  reason = null,
  session = null,
) {
  const options = session ? { new: true, session } : { new: true };
  return Model.findOneAndUpdate(
    { _id: id, isDeleted: false },
    {
      $set: {
        isDeleted: true,
        deletedAt: new Date(),
        deletedBy: actorId,
        deletionReason: reason,
        updatedBy: actorId,
      },
    },
    options,
  );
}
export async function restore(Model, id, actorId) {
  return Model.findOneAndUpdate(
    { _id: id, isDeleted: true },
    {
      $set: {
        isDeleted: false,
        deletedAt: null,
        deletedBy: null,
        deletionReason: null,
        updatedBy: actorId,
      },
    },
    { new: true },
  );
}
