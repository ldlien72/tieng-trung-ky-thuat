/* Hội thoại Quyển 2 — chỉ dùng câu và từ trong 课文 / 生词. */
(function(w){
  const list=w.HN_SCENARIOS||(w.HN_SCENARIOS=[]);
  function S(o){ list.push(o); }
  S({id:'q2-thuvien',title:'Đến thư viện',title_zh:'去图书馆',level:2,src:'textbook',lesson:16,topic:'study',start:'s1',nodes:{
    s1:{npc:{zh:'我现在去图书馆，你跟我一起去，好吗？',py:'Wǒ xiànzài qù túshūguǎn, nǐ gēn wǒ yìqǐ qù, hǎo ma?',vi:'Tôi bây giờ đi thư viện, bạn đi cùng tôi, được không?'},
      expect:[
        {zh:'好，咱们走吧。',py:'Hǎo, zánmen zǒu ba.',vi:'Được, chúng mình đi thôi.',tags:['colloquial'],next:'s2'},
        {zh:'好啊。',py:'Hǎo a.',vi:'Được chứ.',tags:['colloquial'],next:'s2'}
      ],hint:'Đồng ý và rủ đi cùng.'},
    s2:{npc:{zh:'你常去图书馆吗？',py:'Nǐ cháng qù túshūguǎn ma?',vi:'Bạn có thường đến thư viện không?'},
      expect:[
        {zh:'常去。我常借书，也常在那儿看书。',py:'Cháng qù. Wǒ cháng jiè shū, yě cháng zài nàr kàn shū.',vi:'Thường đến. Tôi thường mượn sách, cũng thường đọc ở đó.',tags:['colloquial'],next:'end'},
        {zh:'有时候借书，有时候上网查资料。',py:'Yǒu shíhou jiè shū, yǒu shíhou shàng wǎng chá zīliào.',vi:'Có lúc mượn sách, có lúc lên mạng tra tài liệu.',tags:['colloquial'],next:'end'}
      ],hint:'Nói bạn thường làm gì ở thư viện.'}
  }});
  S({id:'q2-dang-lam-gi',title:'Đang làm gì vậy?',title_zh:'他在做什么呢',level:2,src:'textbook',lesson:17,topic:'daily',start:'s1',nodes:{
    s1:{npc:{zh:'麦克在宿舍吗？',py:'Màikè zài sùshè ma?',vi:'Mike có ở ký túc xá không?'},
      expect:[{zh:'在。',py:'Zài.',vi:'Có.',tags:['colloquial'],next:'s2'}],hint:'Trả lời có ở đây.'},
    s2:{npc:{zh:'他在做什么呢？',py:'Tā zài zuò shénme ne?',vi:'Anh ấy đang làm gì vậy?'},
      expect:[
        {zh:'他正在听音乐呢。',py:'Tā zhèngzài tīng yīnyuè ne.',vi:'Anh ấy đang nghe nhạc.',tags:['colloquial'],next:'end'},
        {zh:'他正听课文录音呢。',py:'Tā zhèng tīng kèwén lùyīn ne.',vi:'Anh ấy đang nghe băng bài khóa.',tags:['colloquial'],next:'end'}
      ],hint:'Dùng 在 / 正在 / 正 + động từ.'}
  }});
  S({id:'q2-buu-dien',title:'Gửi bưu kiện',title_zh:'去邮局寄包裹',level:2,src:'textbook',lesson:18,topic:'errand',start:'s1',nodes:{
    s1:{npc:{zh:'张东，你要去哪儿？',py:'Zhāng Dōng, nǐ yào qù nǎr?',vi:'Trương Đông, bạn định đi đâu?'},
      expect:[{zh:'我去邮局寄包裹。',py:'Wǒ qù yóujú jì bāoguǒ.',vi:'Tôi đi bưu điện gửi bưu kiện.',tags:['colloquial'],next:'s2'}],hint:'Nói bạn đi bưu điện.'},
    s2:{npc:{zh:'你顺便替我买几张邮票，行吗？',py:'Nǐ shùnbiàn tì wǒ mǎi jǐ zhāng yóupiào, xíng ma?',vi:'Bạn tiện thể mua giúp tôi vài tem, được không?'},
      expect:[
        {zh:'好的。',py:'Hǎo de.',vi:'Được.',tags:['colloquial'],next:'end'},
        {zh:'行，没问题。',py:'Xíng, méi wèntí.',vi:'Được, không sao.',tags:['colloquial'],next:'end'}
      ],hint:'Đồng ý giúp mua tem.'}
  }});
  S({id:'q2-thu-ao',title:'Thử áo lông vũ',title_zh:'可以试试吗',level:2,src:'textbook',lesson:19,topic:'shopping',start:'s1',nodes:{
    s1:{npc:{zh:'你看看这件怎么样？又好又便宜。',py:'Nǐ kànkan zhè jiàn zěnmeyàng? Yòu hǎo yòu piányi.',vi:'Bạn xem cái này thế nào? Vừa đẹp vừa rẻ.'},
      expect:[
        {zh:'这件有一点儿长。有短一点儿的吗？',py:'Zhè jiàn yǒu yìdiǎnr cháng. Yǒu duǎn yìdiǎnr de ma?',vi:'Cái này hơi dài. Có cái ngắn hơn không?',tags:['colloquial'],next:'s2'},
        {zh:'我试试可以吗？',py:'Wǒ shìshi kěyǐ ma?',vi:'Tôi thử được không?',tags:['colloquial'],next:'s2'}
      ],hint:'Nói về kích cỡ hoặc xin thử.'},
    s2:{npc:{zh:'当然可以。你再试试这一件。',py:'Dāngrán kěyǐ. Nǐ zài shìshi zhè yí jiàn.',vi:'Tất nhiên được. Bạn thử thêm cái này.'},
      expect:[{zh:'这件不大不小，正合适。',py:'Zhè jiàn bú dà bú xiǎo, zhèng héshì.',vi:'Cái này không to không nhỏ, vừa vặn.',tags:['colloquial'],next:'end'}],hint:'Nói vừa vặn.'}
  }});
  S({id:'q2-sinh-nhat',title:'Chúc sinh nhật',title_zh:'祝你生日快乐',level:2,src:'textbook',lesson:20,topic:'party',start:'s1',nodes:{
    s1:{npc:{zh:'你的生日是几月几号？',py:'Nǐ de shēngrì shì jǐ yuè jǐ hào?',vi:'Sinh nhật bạn là ngày tháng nào?'},
      expect:[{zh:'我的生日是十月十八号。',py:'Wǒ de shēngrì shì shí yuè shíbā hào.',vi:'Sinh nhật tôi là ngày 18 tháng 10.',tags:['colloquial'],next:'s2'}],hint:'Nói ngày sinh nhật (theo bài).'},
    s2:{npc:{zh:'我准备举行一个生日晚会。你也来参加，好吗？',py:'Wǒ zhǔnbèi jǔxíng yí ge shēngrì wǎnhuì. Nǐ yě lái cānjiā, hǎo ma?',vi:'Tôi tổ chức dạ hội sinh nhật. Bạn cũng đến, được không?'},
      expect:[{zh:'好。我一定去。祝你生日快乐！',py:'Hǎo. Wǒ yídìng qù. Zhù nǐ shēngrì kuàilè!',vi:'Được. Tôi nhất định đến. Chúc bạn sinh nhật vui vẻ!',tags:['colloquial'],next:'end'}],hint:'Chúc mừng sinh nhật.'}
  }});
  S({id:'q2-xuat-phat',title:'Xuất phát 7 giờ 15',title_zh:'七点一刻出发',level:2,src:'textbook',lesson:21,topic:'schedule',start:'s1',nodes:{
    s1:{npc:{zh:'同学们，明天我们去爬山。',py:'Tóngxuémen, míngtiān wǒmen qù pá shān.',vi:'Các em, ngày mai chúng ta đi leo núi.'},
      expect:[{zh:'太好了！老师，您去吗？',py:'Tài hǎo le! Lǎoshī, nín qù ma?',vi:'Hay quá! Thầy/cô có đi không?',tags:['formal'],next:'s2'}],hint:'Hỏi thầy cô có đi không.'},
    s2:{npc:{zh:'去。明天早上七点在楼前集合上车，七点一刻准时出发。',py:'Qù. Míngtiān zǎoshang qī diǎn zài lóu qián jíhé shàng chē, qī diǎn yí kè zhǔnshí chūfā.',vi:'Có. Sáng mai 7 giờ tập hợp lên xe, 7 giờ 15 xuất phát đúng giờ.'},
      expect:[{zh:'中午回来吗？',py:'Zhōngwǔ huílai ma?',vi:'Trưa có về không?',tags:['colloquial'],next:'end'}],hint:'Hỏi giờ về.'}
  }});
  S({id:'q2-so-thich',title:'Nói về sở thích',title_zh:'谈谈自己的爱好',level:2,src:'textbook',lesson:22,topic:'hobby',start:'s1',nodes:{
    s1:{npc:{zh:'你有什么爱好？',py:'Nǐ yǒu shénme àihào?',vi:'Bạn có sở thích gì?'},
      expect:[
        {zh:'我的爱好是看京剧。',py:'Wǒ de àihào shì kàn jīngjù.',vi:'Sở thích của tôi là xem Kinh kịch.',tags:['colloquial'],next:'s2'},
        {zh:'我喜欢玩电脑。',py:'Wǒ xǐhuan wán diànnǎo.',vi:'Tôi thích chơi máy tính.',tags:['colloquial'],next:'end'},
        {zh:'我喜欢听音乐。',py:'Wǒ xǐhuan tīng yīnyuè.',vi:'Tôi thích nghe nhạc.',tags:['colloquial'],next:'end'}
      ],hint:'Nói một sở thích trong bài.'},
    s2:{npc:{zh:'你喜欢看京剧？',py:'Nǐ xǐhuan kàn jīngjù?',vi:'Bạn thích xem Kinh kịch à?'},
      expect:[{zh:'是啊，非常喜欢。我还想学唱京剧。',py:'Shì a, fēicháng xǐhuan. Wǒ hái xiǎng xué chàng jīngjù.',vi:'Vâng, rất thích. Tôi còn muốn học hát Kinh kịch.',tags:['colloquial'],next:'end'}],hint:'Nhấn mạnh mức độ thích.'}
  }});
  S({id:'q2-hoi-duong',title:'Hỏi đường đến bảo tàng',title_zh:'博物馆在哪儿',level:2,src:'textbook',lesson:23,topic:'directions',start:'s1',nodes:{
    s1:{npc:{zh:'劳驾，我打听一下儿，博物馆在哪儿？',py:'Láojià, wǒ dǎting yíxiàr, bówùguǎn zài nǎr?',vi:'Xin lỗi, bảo tàng ở đâu ạ?'},
      expect:[{zh:'博物馆在东边。',py:'Bówùguǎn zài dōngbian.',vi:'Bảo tàng ở phía đông.',tags:['colloquial'],next:'s2'}],hint:'Chỉ phương hướng.'},
    s2:{npc:{zh:'离这儿有多远？',py:'Lí zhèr yǒu duō yuǎn?',vi:'Cách đây bao xa?'},
      expect:[{zh:'从这儿到那儿大概有七八百米。',py:'Cóng zhèr dào nàr dàgài yǒu qī bā bǎi mǐ.',vi:'Từ đây đến đó khoảng bảy tám trăm mét.',tags:['colloquial'],next:'end'}],hint:'Nói khoảng cách.'}
  }});
  S({id:'q2-taiji',title:'Học thái cực quyền',title_zh:'我想学太极拳',level:2,src:'textbook',lesson:24,topic:'sport',start:'s1',nodes:{
    s1:{npc:{zh:'你会打太极拳吗？',py:'Nǐ huì dǎ tàijíquán ma?',vi:'Bạn có biết đánh thái cực quyền không?'},
      expect:[{zh:'不会。你想不想学？',py:'Bú huì. Nǐ xiǎng bu xiǎng xué?',vi:'Không. Bạn có muốn học không?',tags:['colloquial'],next:'s2'}],hint:'Trả lời chưa biết và hỏi lại.'},
    s2:{npc:{zh:'想学。我们去报名吧。',py:'Xiǎng xué. Wǒmen qù bào míng ba.',vi:'Muốn học. Chúng ta đi ghi tên đi.'},
      expect:[{zh:'好。',py:'Hǎo.',vi:'Được.',tags:['colloquial'],next:'end'}],hint:'Đồng ý ghi tên.'}
  }});
  S({id:'q2-dien-thoai',title:'Gọi điện tìm bạn',title_zh:'他来电话了',level:2,src:'textbook',lesson:26,topic:'phone',start:'s1',nodes:{
    s1:{npc:{zh:'喂！是田芳吗？',py:'Wéi! Shì Tián Fāng ma?',vi:'Alo! Có phải Điền Phương không?'},
      expect:[{zh:'田芳不在。是张东吧。',py:'Tián Fāng bú zài. Shì Zhāng Dōng ba.',vi:'Điền Phương không có nhà. Là Trương Đông đấy à.',tags:['colloquial'],next:'s2'}],hint:'Nói người cần gặp không có nhà.'},
    s2:{npc:{zh:'阿姨，您好！田芳去哪儿了？',py:'Āyí, nín hǎo! Tián Fāng qù nǎr le?',vi:'Chào cô ạ! Điền Phương đi đâu rồi?'},
      expect:[{zh:'她四点多就去同学家了。你打她的手机吧。',py:'Tā sì diǎn duō jiù qù tóngxué jiā le. Nǐ dǎ tā de shǒujī ba.',vi:'Hơn 4 giờ cô ấy đã đến nhà bạn rồi. Bạn gọi máy di động của cô ấy đi.',tags:['formal'],next:'end'}],hint:'Nói đã đi và gợi ý gọi di động.'}
  }});
  S({id:'q2-kham-benh',title:'Khám bệnh',title_zh:'你怎么了',level:2,src:'textbook',lesson:27,topic:'health',start:'s1',nodes:{
    s1:{npc:{zh:'你怎么了？',py:'Nǐ zěnme le?',vi:'Bạn bị làm sao?'},
      expect:[{zh:'肚子疼得厉害。',py:'Dùzi téng de lìhai.',vi:'Đau bụng dữ dội.',tags:['colloquial'],next:'s2'}],hint:'Nói triệu chứng.'},
    s2:{npc:{zh:'发烧吗？',py:'Fā shāo ma?',vi:'Có sốt không?'},
      expect:[{zh:'不发烧。',py:'Bù fā shāo.',vi:'Không sốt.',tags:['colloquial'],next:'end'}],hint:'Trả lời có sốt hay không.'}
  }});
  S({id:'q2-tan-lam',title:'Tan làm rồi về nhà',title_zh:'我早就下班了',level:2,src:'textbook',lesson:28,topic:'work',start:'s1',nodes:{
    s1:{npc:{zh:'怎么现在才下班？',py:'Zěnme xiànzài cái xiàbān?',vi:'Sao bây giờ mới tan làm?'},
      expect:[{zh:'我早就下班了。路上堵车堵得厉害。',py:'Wǒ zǎo jiù xiàbān le. Lù shang dǔ chē dǔ de lìhai.',vi:'Tôi tan làm từ sớm rồi. Trên đường tắc xe rất nặng.',tags:['colloquial'],next:'s2'}],hint:'Giải thích đã tan làm sớm nhưng tắc đường. Chỉ dùng từ trong bài (下班, 堵车).'},
    s2:{npc:{zh:'你今天看了几套房子？',py:'Nǐ jīntiān kàn le jǐ tào fángzi?',vi:'Hôm nay anh xem mấy căn nhà?'},
      expect:[{zh:'看了七八套。有一套我觉得不错。',py:'Kàn le qī bā tào. Yǒu yí tào wǒ juéde búcuò.',vi:'Xem bảy tám căn. Có một căn tôi thấy không tồi.',tags:['colloquial'],next:'end'}],hint:'Nói đã xem nhà.'}
  }});
})(window);
