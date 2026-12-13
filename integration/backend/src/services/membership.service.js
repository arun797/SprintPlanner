import prisma from "../config/prisma.js";
export const validateProjectMember=async (projectId,userId)=>{
    const member = await prisma.project_members.findFirst({
        where:{
            project_id:projectId,
            user_id:userId
        }
    })
    return member !==null
}
