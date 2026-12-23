type Response = { t: string; reply: string; fx: Record<string, number> };
type Opening = { t: string; followUp: string; responses: Response[] };
export type Conversation = { mood: string; question: string; choices: Opening[] };

export function waitingFor(text: string, days: number): Conversation {
  return {
    mood: `Đã chờ ${days} ngày`,
    question: `Bạn còn nhớ chuyện “${text}” chứ? Mình có nên chờ nữa không?`,
    choices: [
      {
        t: "Mình xin lỗi vì đã để bạn chờ.",
        followUp: "Điều làm mình buồn là cứ phải tự đoán. Lần tới bạn sẽ nói sớm hơn chứ?",
        responses: [
          { t: "Ừ. Khi đổi kế hoạch, mình sẽ báo ngay.", reply: "Vậy mình yên tâm hơn. Chuyện đã hẹn, khi nào làm được thì báo mình nhé.", fx: { trust: 5, stress: -2 } },
          { t: "Mình chưa dám chắc. Đừng dành cả ngày để đợi mình.", reply: "Được. Mình sẽ cứ làm việc của mình trước.", fx: { stress: -3, trust: -2 } },
        ],
      },
      {
        t: "Mình đang quá tải, cho mình nói thật nhé.",
        followUp: "Ừ, mình nghe đây. Bạn cần mình làm gì?",
        responses: [
          { t: "Nghe mình kể một chút là đủ.", reply: "Ừ. Cứ kể từ đầu đi, mình chưa đi đâu cả.", fx: { stress: -5, trust: 3 } },
          { t: "Cho mình thêm thời gian.", reply: "Được. Khi nào sẵn sàng thì bạn chủ động nhé.", fx: { stress: -3 } },
        ],
      },
    ],
  };
}

export function lookingBack(what: string, hurt: boolean): Conversation {
  return {
    mood: hurt ? "Còn tổn thương" : "Hoài niệm",
    question: hurt ? `Mình vẫn buồn khi nhớ chuyện ${what}. Bạn có muốn nghe không?` : `Hôm nay mình chợt nhớ chuyện ${what}. Bạn nhớ gì nhất?`,
    choices: [
      {
        t: hurt ? "Mình muốn nghe bạn kể." : "Mình nhớ vẻ mặt của bạn hôm ấy.",
        followUp: hurt ? "Lúc đó mình thấy mình chẳng còn quan trọng nữa." : "Mình cứ tưởng chỉ có mình để ý. Khi ấy bạn thấy thế nào?",
        responses: [
          { t: hurt ? "Mình xin lỗi vì đã làm bạn đau." : "Mình thấy gần bạn hơn.", reply: hurt ? "Cảm ơn bạn. Mình vẫn cần thêm thời gian." : "Mình cũng vậy. Thật vui vì hai đứa vẫn nhớ.", fx: { trust: 5, stress: -2 } },
          { t: "Mình vẫn chưa biết phải nói sao.", reply: "Không sao. Cứ nghĩ thêm rồi nói với mình.", fx: { trust: 2 } },
        ],
      },
      {
        t: "Hôm nay mình muốn nói về hiện tại hơn.",
        followUp: "Vậy bây giờ bạn cần gì nhất?",
        responses: [
          { t: "Một người ngồi nghe mình kể.", reply: "Mình nghe đây. Hôm nay có chuyện gì vậy?", fx: { stress: -4, trust: 2 } },
          { t: "Một chút yên tĩnh.", reply: "Được thôi. Mình nói chuyện sau nhé.", fx: { stress: -3 } },
        ],
      },
    ],
  };
}

export function underPressure(direct: boolean, tired: boolean): Conversation {
  return {
    mood: tired ? "Cũng đang mệt" : "Lo cho bạn",
    question: direct
      ? "Bạn đang ôm quá nhiều việc rồi đấy. Muốn mình cùng tìm cách gỡ không?"
      : "Dạo này bạn ít cười hơn. Hôm nay có chuyện gì làm bạn nặng lòng không?",
    choices: [
      {
        t: "Mình cứ thấy bản thân làm gì cũng chưa đủ.",
        followUp: tired ? "Hôm nay mình cũng đuối. Hai đứa thử chọn một việc có thể để mai nhé?" : "Nếu bớt đi một việc tối nay, bạn muốn dành thời gian đó cho điều gì?",
        responses: [
          { t: "Mình muốn nghỉ một tối mà không thấy có lỗi.", reply: "Ừ. Cứ nghỉ đi, tin nhắn của mình mai trả lời cũng được.", fx: { stress: -5 } },
          { t: "Mình muốn ngồi nói chuyện thế này thêm chút nữa.", reply: tired ? "Thêm vài phút thôi nhé, mình cũng cần ngủ sớm." : "Mình còn ở đây. Cứ từ từ kể.", fx: { stress: -2, trust: 4 } },
        ],
      },
      {
        t: "Mình chưa muốn kể. Nói chuyện khác nhé?",
        followUp: "Được chứ. Muốn nghe một chuyện vui hay muốn yên tĩnh một chút?",
        responses: [
          { t: "Kể mình nghe chuyện vui đi.", reply: "Sáng nay mình vẫy tay chào một người suốt cả phút. Hóa ra họ đang gọi xe phía sau mình.", fx: { happy: 4 } },
          { t: "Cho mình chút yên tĩnh nhé.", reply: "Ừ, mình sẽ để bạn nghỉ. Khi nào muốn nói thì nhắn nhé.", fx: { stress: -3 } },
        ],
      },
    ],
  };
}

export function jobSearch(): Conversation {
  return {
    mood: "Đang tìm việc",
    question: "Sáng nay mình vẫn dậy đúng giờ đi làm. Rồi mới nhớ là chẳng còn chỗ nào để đến.",
    choices: [
      {
        t: "Bạn muốn kể chuyện hôm đó không?",
        followUp: "Đến lúc dọn bàn mình vẫn chưa tin. Giờ mình ngại nhất là nói với gia đình.",
        responses: [
          { t: "Mình nghe đây. Bạn cứ kể từ từ.", reply: "Để mình kể từ đầu nhé. Lâu rồi mình mới nói được chuyện này.", fx: { trust: 5 } },
          { t: "Thử nói với mình trước, như đang nói với người nhà nhé?", reply: "Ừ. Chắc mình sẽ bắt đầu bằng chuyện sáng nay.", fx: { trust: 3, social: 3 } },
        ],
      },
      {
        t: "Bạn muốn mình giúp gì trong lúc tìm việc?",
        followUp: "Mình viết lại hồ sơ ba lần rồi. Bạn đọc thử được không?",
        responses: [
          { t: "Gửi mình nhé. Mình sẽ đọc cùng bạn.", reply: "Bạn nhắc mới nhớ, mình quên kể về dự án đầu tiên.", fx: { trust: 4, stress: 2 } },
          { t: "Mình không rành hồ sơ, nhưng có thể tập phỏng vấn cùng bạn.", reply: "Hay đấy. Để mình thử giới thiệu bản thân trước nhé.", fx: { social: 4, trust: 2 } },
        ],
      },
    ],
  };
}
