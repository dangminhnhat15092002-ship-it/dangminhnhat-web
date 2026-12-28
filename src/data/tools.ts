export type ToolCategory = "Hình học 3D" | "Đại số" | "Tin học" | "Tài nguyên" | "Công cụ giảng dạy" | "Vật lý";
export interface ToolItem { id:string; title:string; description:string; category:ToolCategory; href:string; updatedAt:string; actionLabel:string; previewType:"placeholder"|"image"; previewSrc?:string }
export const TOOLS_DATA:ToolItem[]=[
 {id:"hinh-hoc-3d",title:"Phòng dựng hình học không gian 3D",description:"Dựng hình chóp, lăng trụ, lập phương; thêm điểm, nhập tọa độ tự do và trực quan hóa hình học ngay trong không gian 3D.",category:"Hình học 3D",href:"/studio-3d",updatedAt:"Không gian mô phỏng 3D",actionLabel:"Mở công cụ",previewType:"placeholder"},
 {id:"hang-dang-thuc",title:"Phòng học hằng đẳng thức",description:"Khám phá 7 hằng đẳng thức bằng mô hình diện tích tương tác, kiểm chứng trực quan từng bước và luyện tập kiến thức.",category:"Đại số",href:"/hang-dang-thuc",updatedAt:"Toán học tương tác",actionLabel:"Mở công cụ",previewType:"placeholder"},
 {id:"whiteboard",title:"Bảng trắng tương tác",description:"Không gian viết, vẽ và trình bày bài giảng trực quan với bút, hình khối, ghi chú, văn bản và xuất ảnh PNG.",category:"Công cụ giảng dạy",href:"/whiteboard",updatedAt:"Công cụ giảng dạy",actionLabel:"Mở bảng trắng",previewType:"placeholder"},
 {id:"dao-dong-dieu-hoa",title:"Mô phỏng Dao động Điều hòa",description:"Khám phá con lắc lò xo, con lắc đơn và vòng tròn lượng giác; điều chỉnh thông số, kéo thả mô hình và quan sát đồ thị theo thời gian thực.",category:"Vật lý",href:"/dao-dong-dieu-hoa",updatedAt:"Vật lý tương tác",actionLabel:"Mở mô phỏng",previewType:"placeholder"}
];
export const CATEGORIES=["Tất cả","Hình học 3D","Đại số","Tin học","Tài nguyên","Công cụ giảng dạy","Vật lý"] as const;
