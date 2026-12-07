import { useQuery } from "@tanstack/react-query";
import { getCategories } from "../api/categories";

export const useCategories = () => {
  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  return { categoriesQuery };
};
