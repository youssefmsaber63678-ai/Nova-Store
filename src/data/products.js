export const products=[
 {
id:1,name:'جاكيت تيدي كلاسيك',category:'أزياء',price:1190,rating:4.9,tag:'الأكثر مبيعًا',image:'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=700&q=80',description:'جاكيت ناعم بقصة مريحة وتصميم كلاسيكي، ليكون رفيقك الدافئ في الأيام الباردة.'}
,
 {
id:2,name:'حقيبة ميني جلدية',category:'إكسسوارات',price:890,rating:4.8,tag:'جديد',image:'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=80',description:'حقيبة يومية صغيرة من خامة ناعمة، بمساحة مدروسة لكل أساسياتك.'}
,
 {
id:3,name:'سيروم إشراقة البشرة',category:'عناية',price:420,rating:4.7,tag:'مفضل',image:'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=700&q=80',description:'تركيبة خفيفة تمنح بشرتك ترطيبًا وإشراقة طبيعية كل صباح.'}
,
 {
id:4,name:'طقم شموع هادئ',category:'منزل',price:350,rating:4.9,tag:'حصري',image:'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=700&q=80',description:'ثلاث شموع معطرة تمنح منزلك لمسة دافئة ومريحة.'}
,
 {
id:5,name:'قميص قطن واسع',category:'أزياء',price:650,rating:4.6,tag:'',image:'https://images.unsplash.com/photo-1598032895397-b9472444bf93?auto=format&fit=crop&w=700&q=80',description:'قميص قطني فضفاض سهل التنسيق للاستخدام اليومي.'}
,
 {
id:6,name:'نظارات شمسية ريترو',category:'إكسسوارات',price:520,rating:4.8,tag:'جديد',image:'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=80',description:'إطار ريترو أنيق بعدسات تحميك من أشعة الشمس.'}
,
 {
id:7,name:'مرطب يومي خفيف',category:'عناية',price:310,rating:4.5,tag:'',image:'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=700&q=80',description:'مرطب لطيف سريع الامتصاص للاستخدام اليومي.'}
,
 {
id:8,name:'وسادة كتان طبيعية',category:'منزل',price:480,rating:4.7,tag:'',image:'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=700&q=80',description:'وسادة بملمس كتاني طبيعي تضيف هدوءًا لغرفتك.'}

];

const categoryIcons = { 'الكل': '✦', 'أزياء': '♧', 'إكسسوارات': '◌', 'عناية': '☼', 'منزل': '⌂' }
const countLabel = (n) => (n === 1 ? 'منتج واحد' : n === 2 ? 'منتجان' : n <= 10 ? `${n} منتجات` : `${n} منتج`)

export const buildCategories = (list) => {
  const names = [...new Set(list.map((p) => p.category))]
  return [
    { name: 'الكل', icon: categoryIcons['الكل'], count: countLabel(list.length) },
    ...names.map((name) => ({
      name,
      icon: categoryIcons[name] || '•',
      count: countLabel(list.filter((p) => p.category === name).length),
    })),
  ]
}

export const money = (n) => new Intl.NumberFormat('ar-EG').format(n) + ' ج.م'
